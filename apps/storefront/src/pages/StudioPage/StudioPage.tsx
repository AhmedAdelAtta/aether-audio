import { useState } from 'react'

import { ArrowUpRight, Layers, Pause, RotateCw } from 'lucide-react'

import type { CatalogueProductDetail } from '@aether/shared'

import { formatPrice } from '@/lib/format'

import { catalogueApi } from '@/services/catalogue'
import { ApiError, resolveAssetUrl } from '@/services/api'

import ProductViewer from '@/features/configurator/components/ProductViewer'

import { ButtonLink } from '@/components/ui/Button/Button'
import PageLoader from '@/components/ui/PageLoader/PageLoader'

import useCatalogueConfiguration from '@/hooks/useCatalogueConfiguration'
import useCatalogueQuery from '@/hooks/useCatalogueQuery'

import styles from './StudioPage.module.css'

import ViewerErrorBoundary from '@/features/configurator/components/ViewerErrorBoundary'

import { useSearchParams } from 'react-router'
import { storefrontApi } from '@/services/storefront'

async function getStudioProduct(slug: string, signal: AbortSignal) {
  try {
    const product = await catalogueApi.getProduct(slug, signal)

    return product.isConfigurable && product.variants.length > 0 ? product : null
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null
    }

    throw error
  }
}

async function loadStudioProduct(signal: AbortSignal, requestedSlug: string) {
  // Explicit product selection takes priority.
  if (requestedSlug) {
    return getStudioProduct(requestedSlug, signal)
  }

  // Otherwise, try the configured homepage flagship.
  const homepage = await storefrontApi.getHomepage(signal)

  if (homepage.flagshipProductSlug) {
    const flagship = await getStudioProduct(homepage.flagshipProductSlug, signal)

    if (flagship) return flagship
  }

  // Fall back to another configurable product.
  let page = 1

  while (true) {
    const response = await catalogueApi.getProducts(
      {
        configurable: true,
        sort: 'featured',
        page,
        limit: 100,
      },
      signal,
    )

    for (const candidate of response.data) {
      if (candidate.slug === homepage.flagshipProductSlug) {
        continue
      }

      const product = await getStudioProduct(candidate.slug, signal)

      if (product) return product
    }

    if (!response.meta.hasNextPage) {
      return null
    }

    page += 1
  }
}

interface StudioContentProps {
  product: CatalogueProductDetail
}

function StudioContent({ product }: StudioContentProps) {
  const [autoRotate, setAutoRotate] = useState(false)
  const [exploded, setExploded] = useState(false)

  const {
    selectedVariant,
    finishId,
    materialId,
    availableFinishes,
    availableMaterials,
    configurationQuery,
    getMaterialVariant,
    setFinish,
    setMaterial,
  } = useCatalogueConfiguration(product)

  const selectedFinish = selectedVariant?.finish

  const modelUrl = product.modelAsset ? resolveAssetUrl(product.modelAsset.url) : ''

  const fallbackMedia =
    product.media.find(
      (media) =>
        media.type === 'IMAGE' && media.purpose === 'STUDIO' && media.finishSlug === finishId,
    ) ??
    product.media.find(
      (media) =>
        media.type === 'IMAGE' && media.purpose === 'PRODUCT' && media.finishSlug === finishId,
    ) ??
    product.primaryImage

  const fallbackImage = fallbackMedia ? resolveAssetUrl(fallbackMedia.url) : ''

  const fallbackAlt = fallbackMedia?.altText ?? product.name

  const hasModel = Boolean(modelUrl && selectedVariant)

  return (
    <section className="container shell-page">
      <h1>AETHER Studio.</h1>

      <div className={styles.layout}>
        {hasModel ? (
          <ViewerErrorBoundary
            key={modelUrl}
            fallback={
              <div className={styles.previewFallback}>
                {fallbackImage && <img src={fallbackImage} alt={fallbackAlt} decoding="async" />}

                <p role="status">Interactive 3D preview is temporarily unavailable.</p>
              </div>
            }
          >
            <ProductViewer
              modelUrl={modelUrl}
              finishColor={selectedFinish?.hexColor ?? '#202124'}
              material={materialId}
              fallbackImage={fallbackImage}
              fallbackAlt={fallbackAlt}
              autoRotate={autoRotate}
              exploded={exploded}
              onInteraction={() => setAutoRotate(false)}
            />
          </ViewerErrorBoundary>
        ) : (
          <div className={styles.previewFallback}>
            {fallbackImage && <img src={fallbackImage} alt={fallbackAlt} decoding="async" />}

            <p>Interactive 3D preview is currently unavailable.</p>
          </div>
        )}

        <aside className={styles.panel}>
          <p className={styles.eyebrow}>{product.name}</p>

          <h2>Make it yours.</h2>

          <span className={styles.price} aria-live="polite">
            {selectedVariant
              ? formatPrice(selectedVariant.price, selectedVariant.currency)
              : 'Unavailable'}
          </span>

          <fieldset className={styles.fieldset}>
            <legend>
              Finish
              {selectedFinish ? ` — ${selectedFinish.name}` : ''}
            </legend>

            <div className={styles.finishes}>
              {availableFinishes.map((finish) => (
                <button
                  key={finish.id}
                  type="button"
                  className={styles.finishButton}
                  aria-label={finish.name}
                  aria-pressed={finishId === finish.slug}
                  title={finish.name}
                  onClick={() => setFinish(finish.slug)}
                >
                  <span
                    className={styles.swatch}
                    style={{
                      backgroundColor: finish.hexColor ?? '#202124',
                    }}
                  />
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className={styles.fieldset}>
            <legend>Material</legend>

            <div className={styles.materials}>
              {availableMaterials.map((material) => {
                const variant = getMaterialVariant(material.slug)

                return (
                  <button
                    key={material.id}
                    type="button"
                    className={styles.materialButton}
                    aria-pressed={materialId === material.slug}
                    onClick={() => setMaterial(material.slug)}
                  >
                    <span>{material.name}</span>

                    <span>
                      {variant ? formatPrice(variant.price, variant.currency) : 'Unavailable'}
                    </span>
                  </button>
                )
              })}
            </div>
          </fieldset>

          {selectedVariant && !selectedVariant.isPurchasable && (
            <p className={styles.availabilityNotice} role="status">
              This configuration is currently unavailable to order.
            </p>
          )}

          {hasModel && (
            <>
              <button
                type="button"
                className={styles.rotateButton}
                aria-pressed={exploded}
                onClick={() => setExploded((previous) => !previous)}
              >
                <Layers size={18} strokeWidth={1.5} aria-hidden="true" />

                {exploded ? 'Assemble product' : 'Exploded view'}
              </button>

              <button
                type="button"
                className={styles.rotateButton}
                aria-pressed={autoRotate}
                onClick={() => setAutoRotate((previous) => !previous)}
              >
                {autoRotate ? (
                  <Pause size={18} strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <RotateCw size={18} strokeWidth={1.5} aria-hidden="true" />
                )}

                {autoRotate ? 'Pause rotation' : 'Auto rotate'}
              </button>
            </>
          )}

          <div className={styles.purchaseLink}>
            <ButtonLink to={`/product/${encodeURIComponent(product.slug)}?${configurationQuery}`}>
              Continue to product
              <ArrowUpRight size={18} aria-hidden="true" />
            </ButtonLink>
          </div>
        </aside>
      </div>
    </section>
  )
}

export default function StudioPage() {
  const [searchParams] = useSearchParams()

  const requestedProduct = searchParams.get('product')?.trim() ?? ''

  const query = useCatalogueQuery(requestedProduct, loadStudioProduct)

  if (query.isLoading) {
    return <PageLoader label="Loading AETHER Studio" />
  }

  if (query.error) {
    return (
      <section className="container shell-page">
        <div className={styles.status}>
          <h1>Studio unavailable.</h1>

          <p>{query.error}</p>

          <button type="button" className={styles.rotateButton} onClick={query.retry}>
            Try again
          </button>
        </div>
      </section>
    )
  }

  if (!query.data) {
    return (
      <section className="container shell-page">
        <div className={styles.status}>
          <h1>Studio unavailable.</h1>

          <p>
            {requestedProduct
              ? 'This product is currently unavailable for customization.'
              : 'There is currently no product available for customization.'}
          </p>

          <ButtonLink to="/collection">
            Explore collection
            <ArrowUpRight size={18} aria-hidden="true" />
          </ButtonLink>
        </div>
      </section>
    )
  }

  return <StudioContent key={query.data.id} product={query.data} />
}
