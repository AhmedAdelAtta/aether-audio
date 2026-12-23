import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'

import { productMedia } from '@/data/productMedia'
import { formatPrice } from '@/lib/format'
import type { Product, ProductCategory } from '@/types/product'

import styles from './ProductCard.module.css'

const categoryLabels: Record<ProductCategory, string> = {
  wireless: 'Wireless headphones',
  studio: 'Studio headphones',
  earbuds: 'Wireless earbuds',
}

interface ProductCardProps {
  product: Product
}

export default function ProductCard({ product }: ProductCardProps) {
  const media = productMedia[product.id]

  return (
    <article className={styles.card}>
      <Link to={`/product/${product.slug}`} className={styles.link}>
        <div className={styles.media}>
          <img
            src={media.src}
            alt={media.alt}
            loading="lazy"
            decoding="async"
            className={styles.image}
          />

          <span className={styles.arrow} aria-hidden="true">
            <ArrowUpRight size={20} strokeWidth={1.5} />
          </span>
        </div>

        <div className={styles.content}>
          <p className={styles.category}>{categoryLabels[product.category]}</p>

          <div className={styles.heading}>
            <h3>{product.name}</h3>

            <span className={styles.price}>{formatPrice(product.price)}</span>
          </div>

          <p className={styles.tagline}>{product.tagline}</p>

          <p className={styles.finishes}>
            {product.finishes.length} {product.finishes.length === 1 ? 'finish' : 'finishes'}
          </p>
        </div>
      </Link>
    </article>
  )
}
