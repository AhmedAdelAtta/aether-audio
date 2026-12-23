import { Link } from 'react-router'

import { ArrowUpRight, ChevronDown, X } from 'lucide-react'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { productMedia } from '@/data/productMedia'
import { formatPrice } from '@/lib/format'

import type { Product, ProductId } from '@/types/product'

import type { ComparisonRow } from '../../utils/comparison'

import { MIN_COMPARE_PRODUCTS } from '@/features/collection/utils/collection'

import styles from './ComparisonTable.module.css'

interface ComparisonTableProps {
  products: Product[]
  availableProducts: Product[]
  rows: ComparisonRow[]
  onReplace: (currentId: ProductId, nextId: ProductId) => void
  onRemove: (productId: ProductId) => void
}

export default function ComparisonTable({
  products,
  availableProducts,
  rows,
  onReplace,
  onRemove,
}: ComparisonTableProps) {
  const reduceMotion = useReducedMotion()

  const canRemove = products.length > MIN_COMPARE_PRODUCTS

  return (
    <>
      <p className={styles.mobileHint}>Swipe or scroll horizontally to compare all models.</p>

      <div
        className={styles.scrollContainer}
        role="region"
        aria-label="Product comparison table"
        tabIndex={0}
      >
        <table className={styles.table}>
          <caption className={styles.visuallyHidden}>
            AETHER product specifications and features
          </caption>

          <thead>
            <tr>
              <th scope="col" className={styles.corner}>
                Specifications
              </th>

              {products.map((product) => (
                <th key={product.id} scope="col" className={styles.productHeading}>
                  <div className={styles.product}>
                    <div className={styles.media}>
                      <img
                        src={productMedia[product.id].src}
                        alt={productMedia[product.id].alt}
                        loading="lazy"
                        decoding="async"
                      />

                      {canRemove && (
                        <button
                          type="button"
                          className={styles.remove}
                          aria-label={`Remove ${product.name} from comparison`}
                          onClick={() => onRemove(product.id)}
                        >
                          <X size={17} strokeWidth={1.5} />
                        </button>
                      )}
                    </div>

                    <h3>{product.name}</h3>

                    <p className={styles.price}>From {formatPrice(product.price)}</p>

                    {availableProducts.length > 0 && (
                      <div className={styles.selectWrapper}>
                        <select
                          aria-label={`Replace ${product.name}`}
                          value={product.id}
                          onChange={(event) => {
                            const next = availableProducts.find(
                              (item) => item.id === event.target.value,
                            )

                            if (next) {
                              onReplace(product.id, next.id)
                            }
                          }}
                        >
                          <option value={product.id}>{product.name}</option>

                          {availableProducts.map((available) => (
                            <option key={available.id} value={available.id}>
                              {available.name}
                            </option>
                          ))}
                        </select>

                        <ChevronDown size={16} aria-hidden="true" />
                      </div>
                    )}

                    <Link to={`/product/${product.slug}`} className={styles.productLink}>
                      View product
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            <AnimatePresence initial={false}>
              {rows.map((row) => (
                <motion.tr
                  key={row.id}
                  className={row.isDifferent ? styles.different : styles.same}
                  initial={reduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.2,
                  }}
                >
                  <th scope="row">
                    <span className={styles.rowLabel}>
                      {row.isDifferent && (
                        <>
                          <span className={styles.differenceMark} aria-hidden="true" />

                          <span className={styles.visuallyHidden}>Different specification:</span>
                        </>
                      )}

                      {row.label}
                    </span>
                  </th>

                  {row.values.map((value, index) => (
                    <td key={products[index].id}>{value}</td>
                  ))}
                </motion.tr>
              ))}
            </AnimatePresence>

            {rows.length === 0 && (
              <tr>
                <td colSpan={products.length + 1} className={styles.empty}>
                  No differences found between these products.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  )
}
