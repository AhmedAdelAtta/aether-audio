import { lazy, useLayoutEffect } from 'react'

import { motion } from 'motion/react'

import { catalogueApi } from '@/services/catalogue'
import { storefrontApi } from '@/services/storefront'
import { ApiError, resolveAssetUrl } from '@/services/api'

import useCatalogueQuery from '@/hooks/useCatalogueQuery'
import useImageReady from '@/hooks/useImageReady'
import { useReducedMotion } from '@/hooks/useReducedMotion'

import { setInitialLoaderVisible } from '@/components/ui/PageLoader/loader'

import DeferredSection from '@/components/ui/DeferredSection/DeferredSection'

import Hero from '@/features/home/components/Hero/Hero'
import PerformanceStrip from '@/features/home/components/PerformanceStrip/PerformanceStrip'

const ProductStory = lazy(() => import('@/features/home/components/ProductStory/ProductStory'))

const ListeningExperience = lazy(
  () => import('@/features/home/components/ListeningExperience/ListeningExperience'),
)

const StudioPreview = lazy(() => import('@/features/home/components/StudioPreview/StudioPreview'))

const CollectionPreview = lazy(
  () => import('@/features/home/components/CollectionPreview/CollectionPreview'),
)

const ClosingSection = lazy(
  () => import('@/features/home/components/ClosingSection/ClosingSection'),
)

async function loadHomepage(signal: AbortSignal) {
  return storefrontApi.getHomepage(signal)
}

async function loadFlagship(signal: AbortSignal, slug: string) {
  if (!slug) return null

  try {
    return await catalogueApi.getProduct(slug, signal)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null
    }

    throw error
  }
}

async function loadFeaturedProducts(signal: AbortSignal) {
  const response = await catalogueApi.getProducts(
    {
      featured: true,
      sort: 'featured',
      limit: 3,
    },
    signal,
  )

  return response.data
}

export default function HomePage() {
  const reducedMotion = useReducedMotion()

  const homepageQuery = useCatalogueQuery('homepage:content', loadHomepage)

  const content = homepageQuery.data

  const flagshipSlug = content?.flagshipProductSlug ?? ''

  const flagshipQuery = useCatalogueQuery(flagshipSlug, loadFlagship)

  const featuredQuery = useCatalogueQuery('homepage:featured', loadFeaturedProducts)

  const heroImageUrl = resolveAssetUrl(content?.heroImageUrl)

  const imageReady = useImageReady(flagshipSlug ? heroImageUrl : '')

  const flagship = flagshipQuery.data

  const supportsNoiseCancellation =
    flagship?.specifications.some((specification) => {
      const key = specification.key.toLowerCase().replace(/[^a-z0-9]/g, '')

      return (
        ['noisecancellation', 'anc'].includes(key) &&
        specification.valueType === 'BOOLEAN' &&
        specification.value === true
      )
    }) ?? false

  const canPreviewStudio = Boolean(flagship?.isConfigurable)

  const isLoading =
    homepageQuery.isLoading ||
    (Boolean(flagshipSlug) && flagshipQuery.isLoading) ||
    (Boolean(flagship) && imageReady.isLoading)

  useLayoutEffect(() => {
    setInitialLoaderVisible(isLoading)
  }, [isLoading])

  if (isLoading) {
    return null
  }

  if (homepageQuery.error || !content) {
    return (
      <section className="container" style={{ paddingBlock: 120 }} role="alert">
        <h1>Discover AETHER.</h1>

        <p>Unable to load the homepage content.</p>

        <button type="button" onClick={homepageQuery.retry}>
          Try again
        </button>
      </section>
    )
  }

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{
        duration: reducedMotion ? 0 : 0.35,
      }}
    >
      {flagshipQuery.error && (
        <section className="container" style={{ paddingBlock: 120 }} role="alert">
          <h1>Discover AETHER.</h1>

          <p>Unable to load our featured product.</p>

          <button type="button" onClick={flagshipQuery.retry}>
            Try again
          </button>
        </section>
      )}

      {flagship && (
        <>
          <Hero product={flagship} content={content} />

          <PerformanceStrip product={flagship} content={content} />

          <DeferredSection minHeight={720}>
            <ProductStory key={flagship.id} product={flagship} content={content} />
          </DeferredSection>

          {supportsNoiseCancellation && (
            <DeferredSection minHeight={600}>
              <ListeningExperience content={content} />
            </DeferredSection>
          )}

          {canPreviewStudio && (
            <DeferredSection minHeight={700}>
              <StudioPreview key={flagship.id} product={flagship} content={content} />
            </DeferredSection>
          )}
        </>
      )}

      <DeferredSection minHeight={600}>
        <CollectionPreview
          content={content}
          products={featuredQuery.data ?? []}
          isLoading={featuredQuery.isLoading}
          error={featuredQuery.error}
          onRetry={featuredQuery.retry}
        />
      </DeferredSection>

      <DeferredSection minHeight={350}>
        <ClosingSection content={content} />
      </DeferredSection>
    </motion.div>
  )
}
