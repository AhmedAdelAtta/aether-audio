import { ArrowUpRight, ImageOff } from 'lucide-react'
import { Link } from 'react-router'

import type { CatalogueProductSummary } from '@aether/shared'

import { formatPrice } from '@/lib/format'
import { resolveAssetUrl } from '@/services/api'

import styles from './ProductCard.module.css'

interface ProductCardProps {
  product: CatalogueProductSummary
}

export default function ProductCard({ product }: ProductCardProps) {
  const imageUrl = resolveAssetUrl(product.primaryImage?.url)
  const imageAlt = product.primaryImage?.altText ?? product.name

  const price = formatPrice(product.defaultVariantPrice, product.currency)

  const finishCount = product.finishes.length

  return (
    <article className={styles.card}>
      <Link to={`/product/${encodeURIComponent(product.slug)}`} className={styles.link}>
        <div className={styles.media}>
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={imageAlt}
              loading="lazy"
              decoding="async"
              className={styles.image}
            />
          ) : (
            <div
              className={styles.image}
              style={{
                display: 'grid',
                placeItems: 'center',
              }}
              aria-label="Product image unavailable"
            >
              <ImageOff size={40} strokeWidth={1} />
            </div>
          )}

          <span className={styles.arrow} aria-hidden="true">
            <ArrowUpRight size={20} strokeWidth={1.5} />
          </span>
        </div>

        <div className={styles.content}>
          <p className={styles.category}>{product.category.name}</p>

          <div className={styles.heading}>
            <h3>{product.name}</h3>

            <span className={styles.price}>{price}</span>
          </div>

          <p className={styles.tagline}>{product.tagline}</p>

          <p className={styles.finishes}>
            {finishCount} {finishCount === 1 ? 'finish' : 'finishes'}
            {!product.isPurchasable && ' · Out of stock'}
          </p>
        </div>
      </Link>
    </article>
  )
}
