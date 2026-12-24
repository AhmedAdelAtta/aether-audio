import { ArrowUpRight } from 'lucide-react'

import type { CatalogueProductSummary, HomepageContent } from '@aether/shared'

import { ButtonLink } from '@/components/ui/Button/Button'
import ProductCard from '@/components/ui/ProductCard/ProductCard'
import Reveal from '@/components/ui/Reveal/Reveal'

import styles from './CollectionPreview.module.css'

interface CollectionPreviewProps {
  content: HomepageContent
  products: CatalogueProductSummary[]
  isLoading: boolean
  error: string | null | undefined
  onRetry: () => void
}

export default function CollectionPreview({
  content,
  products,
  isLoading,
  error,
  onRetry,
}: CollectionPreviewProps) {
  return (
    <section className={styles.section} aria-labelledby="collection-preview-title">
      <div className={styles.container}>
        <Reveal>
          <div className={styles.header}>
            <div>
              <p className={styles.eyebrow}>{content.collectionEyebrow}</p>

              <h2 id="collection-preview-title">{content.collectionHeading}</h2>

              <p className={styles.description}>{content.collectionDescription}</p>
            </div>

            <ButtonLink to="/collection" variant="secondary">
              {content.collectionCta}

              <ArrowUpRight size={18} />
            </ButtonLink>
          </div>
        </Reveal>

        {isLoading ? (
          <p role="status">Loading the collection...</p>
        ) : error ? (
          <div role="alert">
            <p>Unable to load the featured collection.</p>

            <button type="button" onClick={onRetry}>
              Try again
            </button>
          </div>
        ) : products.length === 0 ? (
          <p>No featured products are currently available.</p>
        ) : (
          <div className={styles.grid}>
            {products.map((product, index) => (
              <Reveal key={product.id} delay={index * 0.12} className={styles.item}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
