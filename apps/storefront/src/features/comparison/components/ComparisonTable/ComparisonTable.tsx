import { Link } from 'react-router'

import { ArrowUpRight, ChevronDown, ImageOff, X } from 'lucide-react'

import { motion, useReducedMotion } from 'motion/react'

import type { CatalogueProductDetail, CatalogueProductSummary } from '@aether/shared'

import { resolveAssetUrl } from '@/services/api'
import { formatPrice } from '@/lib/format'

import type { ComparisonRow } from '../../utils/comparison'

import { MIN_COMPARE_PRODUCTS } from '@/features/collection/utils/collection'

import styles from './ComparisonTable.module.css'

interface ComparisonTableProps {
  products: CatalogueProductDetail[]
  availableProducts: CatalogueProductSummary[]
  rows: ComparisonRow[]
  onReplace: (currentId: string, nextId: string) => void
  onRemove: (productId: string) => void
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
                      {product.primaryImage?.url ? (
                        <img
                          src={resolveAssetUrl(product.primaryImage.url)}
                          alt={product.primaryImage.altText || product.name}
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <div
                          style={{
                            display: 'grid',
                            placeItems: 'center',
                            width: '100%',
                            height: '100%',
                          }}
                        >
                          <ImageOff
                            size={40}
                            strokeWidth={1}
                            aria-label="Product image unavailable"
                          />
                        </div>
                      )}

                      {canRemove && (
                        <button
                          type="button"
                          className={styles.remove}
                          aria-label={`Remove ${product.name} from comparison`}
                          onClick={() => onRemove(product.slug)}
                        >
                          <X size={17} strokeWidth={1.5} />
                        </button>
                      )}
                    </div>

                    <h3>{product.name}</h3>

                    <p className={styles.price}>
                      {formatPrice(product.defaultVariantPrice, product.currency)}
                    </p>

                    {availableProducts.length > 0 && (
                      <div className={styles.selectWrapper}>
                        <select
                          aria-label={`Replace ${product.name}`}
                          value={product.slug}
                          onChange={(event) => {
                            const next = availableProducts.find(
                              (item) => item.slug === event.target.value,
                            )

                            if (next) {
                              onReplace(product.slug, next.slug)
                            }
                          }}
                        >
                          <option value={product.slug}>{product.name}</option>

                          {availableProducts.map((available) => (
                            <option key={available.id} value={available.slug}>
                              {available.name}
                            </option>
                          ))}
                        </select>

                        <ChevronDown size={16} aria-hidden="true" />
                      </div>
                    )}

                    <Link
                      to={`/product/${encodeURIComponent(product.slug)}`}
                      className={styles.productLink}
                    >
                      View product
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => (
              <motion.tr
                key={row.id}
                className={row.isDifferent ? styles.different : undefined}
                initial={reduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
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

                {products.map((product, index) => (
                  <td key={product.id}>{row.values[index] ?? '—'}</td>
                ))}
              </motion.tr>
            ))}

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
