import { ArrowUpRight, X } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router'

import { productMedia } from '@/data/productMedia'
import type { Product, ProductId } from '@/types/product'

import { MAX_COMPARE_PRODUCTS, MIN_COMPARE_PRODUCTS } from '../utils/collection'

import styles from './CompareTray.module.css'

interface CompareTrayProps {
  products: Product[]
  onRemove: (productId: ProductId) => void
  onClear: () => void
}

export default function CompareTray({ products, onRemove, onClear }: CompareTrayProps) {
  const reduceMotion = useReducedMotion()

  const canCompare = products.length >= MIN_COMPARE_PRODUCTS

  const comparisonUrl = `/compare?${new URLSearchParams({
    products: products.map((product) => product.id).join(','),
  }).toString()}`

  return (
    <motion.aside
      className={styles.tray}
      aria-label="Selected products for comparison"
      initial={reduceMotion ? false : { y: 24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{
        y: reduceMotion ? 0 : 24,
        opacity: 0,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.3,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <div className={styles.inner}>
        <div className={styles.info}>
          <p className={styles.title}>Compare products</p>

          <p className={styles.count} aria-live="polite">
            {products.length} of {MAX_COMPARE_PRODUCTS} selected
          </p>
        </div>

        <div className={styles.products}>
          {products.map((product) => (
            <div className={styles.product} key={product.id}>
              <img src={productMedia[product.id].src} alt="" width={48} height={48} />

              <span>{product.name}</span>

              <button
                type="button"
                className={styles.remove}
                aria-label={`Remove ${product.name} from comparison`}
                onClick={() => onRemove(product.id)}
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>

        <div className={styles.actions}>
          <button type="button" className={styles.clear} onClick={onClear}>
            Clear all
          </button>

          {canCompare ? (
            <Link to={comparisonUrl} className={styles.compare}>
              Compare
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          ) : (
            <button type="button" className={styles.compare} disabled>
              Select one more
            </button>
          )}
        </div>
      </div>
    </motion.aside>
  )
}
