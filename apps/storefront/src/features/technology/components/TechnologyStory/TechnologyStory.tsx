import { ArrowUpRight, AudioLines, BatteryCharging, Headphones, Settings2 } from 'lucide-react'

import type { CatalogueSpecification } from '@aether/shared'

import { ButtonLink } from '@/components/ui/Button/Button'
import Reveal from '@/components/ui/Reveal/Reveal'

import { catalogueApi } from '@/services/catalogue'
import { storefrontApi } from '@/services/storefront'
import { ApiError, resolveAssetUrl } from '@/services/api'

import useCatalogueQuery from '@/hooks/useCatalogueQuery'

import styles from './TechnologyStory.module.css'

async function loadTechnologyProduct(signal: AbortSignal) {
  const content = await storefrontApi.getHomepage(signal)

  if (!content.flagshipProductSlug) {
    return null
  }

  try {
    const product = await catalogueApi.getProduct(content.flagshipProductSlug, signal)

    return {
      product,
      content,
    }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null
    }

    throw error
  }
}

function normalizeKey(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '')
}

function formatSpecification(specification: CatalogueSpecification) {
  if (specification.valueType === 'BOOLEAN') {
    const key = normalizeKey(specification.key)

    if (['noisecancellation', 'anc'].includes(key)) {
      return specification.value ? 'ANC' : 'No ANC'
    }

    return specification.value ? 'Yes' : 'No'
  }

  return [String(specification.value), specification.unit]
    .filter(Boolean)
    .join(' ')
    .replace(/\s+hours?\b/i, 'h')
    .replace(/\s+mm\b/i, 'mm')
}

function getFeatureDetails(specification: CatalogueSpecification) {
  const key = normalizeKey(specification.key)

  if (key === 'driversize') {
    return {
      icon: AudioLines,
      label: 'Precision audio drivers',
      description: 'Acoustic engineering at the heart of the listening experience.',
    }
  }

  if (key === 'batterylife') {
    return {
      icon: BatteryCharging,
      label: 'Battery life',
      description: 'Power and listening endurance for this model.',
    }
  }

  if (['noisecancellation', 'anc'].includes(key)) {
    return {
      icon: Headphones,
      label: 'Noise control',
      description: 'The noise cancellation capability of this model.',
    }
  }

  return {
    icon: Settings2,
    label: specification.label,
    description: '',
  }
}

export default function TechnologyStory() {
  const query = useCatalogueQuery('technology:flagship', loadTechnologyProduct)

  if (query.isLoading) {
    return (
      <section id="engineering" className={styles.section}>
        <div className={styles.container}>
          <p role="status">Loading engineering details...</p>
        </div>
      </section>
    )
  }

  if (query.error) {
    return (
      <section id="engineering" className={styles.section}>
        <div className={styles.container} role="alert">
          <p>Unable to load engineering details.</p>

          <button type="button" onClick={query.retry}>
            Try again
          </button>
        </div>
      </section>
    )
  }

  if (!query.data) {
    return (
      <section id="engineering" className={styles.section}>
        <div className={styles.container}>
          <Reveal className={styles.content}>
            <p className={styles.eyebrow}>Engineering philosophy</p>

            <h2>
              Precision you can <span>feel.</span>
            </h2>

            <ButtonLink to="/collection" variant="secondary">
              Explore collection
              <ArrowUpRight size={18} />
            </ButtonLink>
          </Reveal>
        </div>
      </section>
    )
  }

  const { product, content } = query.data

  const preferredKeys = [['driversize'], ['batterylife'], ['noisecancellation', 'anc']]

  const preferredSpecifications = preferredKeys
    .map((keys) =>
      product.specifications.find((specification) =>
        keys.includes(normalizeKey(specification.key)),
      ),
    )
    .filter((specification): specification is CatalogueSpecification => specification !== undefined)

  const specifications = [
    ...preferredSpecifications,
    ...product.specifications.filter(
      (specification) => !preferredSpecifications.some((item) => item.id === specification.id),
    ),
  ].slice(0, 3)

  const features = specifications.map((specification) => ({
    id: specification.id,
    value: formatSpecification(specification),
    ...getFeatureDetails(specification),
  }))

  const imageUrl = resolveAssetUrl(content.craftsmanshipImageUrl)

  return (
    <section className={styles.section} aria-labelledby="engineering-title" id="engineering">
      <div className={styles.container}>
        <div className={styles.intro}>
          <Reveal className={styles.content}>
            <p className={styles.eyebrow}>Engineering philosophy</p>

            <h2 id="engineering-title">
              Precision you can <span>feel.</span>
            </h2>

            <p className={styles.description}>
              Every component serves a purpose. From the acoustic architecture to the materials you
              touch, {product.name} brings sound and industrial design together.
            </p>

            <ButtonLink to={`/product/${encodeURIComponent(product.slug)}`} variant="secondary">
              Discover {product.name}
              <ArrowUpRight size={18} />
            </ButtonLink>
          </Reveal>

          {imageUrl && (
            <Reveal className={styles.media}>
              <img
                src={imageUrl}
                alt={content.craftsmanshipImageAlt}
                loading="lazy"
                decoding="async"
              />
            </Reveal>
          )}
        </div>

        {features.length > 0 && (
          <div className={styles.features}>
            {features.map((feature, index) => {
              const Icon = feature.icon

              return (
                <Reveal key={feature.id} className={styles.feature} delay={index * 0.12}>
                  <Icon size={28} strokeWidth={1.5} aria-hidden="true" />

                  <p className={styles.value}>{feature.value}</p>

                  <h3>{feature.label}</h3>

                  {feature.description && (
                    <p className={styles.featureDescription}>{feature.description}</p>
                  )}
                </Reveal>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
