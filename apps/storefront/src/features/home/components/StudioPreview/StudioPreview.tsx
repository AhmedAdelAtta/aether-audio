import { useRef, useState } from 'react'
import { ArrowUpRight, ImageOff } from 'lucide-react'

import type { CatalogueProductDetail, HomepageContent } from '@aether/shared'

import { ButtonLink } from '@/components/ui/Button/Button'
import { resolveAssetUrl } from '@/services/api'

import styles from './StudioPreview.module.css'

interface StudioPreviewProps {
  product: CatalogueProductDetail
  content: HomepageContent
}

export default function StudioPreview({ product, content }: StudioPreviewProps) {
  const [requestedFinish, setRequestedFinish] = useState(
    product.defaultVariant?.finish.slug ?? product.finishes[0]?.slug ?? '',
  )

  const preloadedImages = useRef(new Set<string>())

  const activeFinish =
    product.finishes.find((finish) => finish.slug === requestedFinish) ?? product.finishes[0]

  if (!activeFinish) return null

  const selectedFinish = activeFinish.slug

  const selectedVariant =
    product.variants.find(
      (variant) =>
        variant.finish.slug === selectedFinish &&
        variant.material.slug === product.defaultVariant?.material.slug,
    ) ?? product.variants.find((variant) => variant.finish.slug === selectedFinish)

  function getPreviewImage(finishSlug: string) {
    const studioImage = product.media.find(
      (item) =>
        item.type === 'IMAGE' && item.purpose === 'STUDIO' && item.finishSlug === finishSlug,
    )

    const productImage = product.media.find(
      (item) =>
        item.type === 'IMAGE' && item.purpose === 'PRODUCT' && item.finishSlug === finishSlug,
    )

    return studioImage ?? productImage ?? null
  }

  function preloadFinish(finishSlug: string) {
    const media = getPreviewImage(finishSlug)

    if (!media) return

    const url = resolveAssetUrl(media.url)

    if (preloadedImages.current.has(url)) return

    const image = new Image()

    image.src = url

    preloadedImages.current.add(url)
  }

  function selectFinish(finishSlug: string) {
    preloadFinish(finishSlug)
    setRequestedFinish(finishSlug)
  }

  const previewImage = getPreviewImage(selectedFinish)

  const configurationQuery = new URLSearchParams({
    product: product.slug,
    finish: selectedFinish,
    material: selectedVariant?.material.slug ?? '',
  }).toString()

  return (
    <section className={styles.section}>
      <div className="container">
        <div className={styles.layout}>
          <div className={styles.content}>
            <p className={styles.eyebrow}>{content.studioEyebrow}</p>

            <h2 className={styles.heading}>
              {content.studioHeading} <span>{content.studioHighlight}</span>
            </h2>

            <p className={styles.description}>
              Explore {product.finishes.length} distinct
              {product.finishes.length === 1 ? ' finish' : ' finishes'}. Choose the details that
              define your {product.name}, then experience your creation from every angle.
            </p>

            <div className={styles.configuration}>
              <p className={styles.finishLabel} aria-live="polite">
                Finish — {activeFinish.name}
              </p>

              <div
                className={styles.swatches}
                role="group"
                aria-label={`Preview ${product.name} finish`}
              >
                {product.finishes.map((finish) => {
                  const isSelected = selectedFinish === finish.slug

                  return (
                    <button
                      key={finish.id}
                      type="button"
                      className={[styles.swatch, isSelected ? styles.selectedSwatch : ''].join(' ')}
                      aria-label={`Preview ${finish.name} finish`}
                      aria-pressed={isSelected}
                      title={finish.name}
                      onPointerEnter={() => preloadFinish(finish.slug)}
                      onFocus={() => preloadFinish(finish.slug)}
                      onClick={() => selectFinish(finish.slug)}
                    >
                      <span
                        className={styles.swatchColor}
                        style={{
                          backgroundColor: finish.hexColor,
                        }}
                      />
                    </button>
                  )
                })}
              </div>
            </div>

            {selectedVariant && (
              <div className={styles.actions}>
                <ButtonLink to={`/studio?${configurationQuery}`} variant="primary">
                  {content.studioCta}

                  <ArrowUpRight size={18} />
                </ButtonLink>
              </div>
            )}
          </div>

          <div className={styles.preview}>
            {previewImage ? (
              <img
                key={previewImage.id}
                src={resolveAssetUrl(previewImage.url)}
                alt={previewImage.altText ?? `${product.name} in ${activeFinish.name}`}
                className={styles.previewImage}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div
                style={{
                  display: 'grid',
                  justifyItems: 'center',
                  gap: 16,
                  padding: 24,
                  textAlign: 'center',
                  color: 'var(--color-titanium)',
                }}
              >
                <ImageOff size={36} strokeWidth={1.2} />

                <span>No preview available for {activeFinish.name}.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
