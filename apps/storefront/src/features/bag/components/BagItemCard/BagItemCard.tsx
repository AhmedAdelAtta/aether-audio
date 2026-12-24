import { Minus, Plus, Trash2 } from 'lucide-react'
import { Link } from 'react-router'

import { formatPrice } from '@/lib/format'
import { useBagStore } from '@/stores/useBagStore'
import type { ResolvedBagItem } from '@/types/bag'

import { getBagItemTotal, getBagItemUnitPrice } from '../../utils/bagTotals'

import styles from './BagItemCard.module.css'

interface BagItemCardProps {
  item: ResolvedBagItem
}

const MAX_QUANTITY = 99

export default function BagItemCard({ item }: BagItemCardProps) {
  const setQuantity = useBagStore((state) => state.setQuantity)
  const removeItem = useBagStore((state) => state.removeItem)

  if (!item.variantId) {
    return (
      <article className={styles.unavailable}>
        <p>{item.productName} — This configuration is no longer available.</p>

        <button type="button" className={styles.removeButton} onClick={() => removeItem(item.id)}>
          Remove item
        </button>
      </article>
    )
  }

  const unitPrice = getBagItemUnitPrice(item)
  const lineTotal = getBagItemTotal(item)

  const configurationQuery = new URLSearchParams({
    finish: item.finishId,
    material: item.materialId,
  }).toString()

  const productUrl = `/product/${encodeURIComponent(item.productSlug)}?${configurationQuery}`

  return (
    <article className={styles.card}>
      <Link to={productUrl} className={styles.imageLink} aria-label={`View ${item.productName}`}>
        {item.imageUrl && (
          <img src={item.imageUrl} alt={item.imageAlt} className={styles.image} loading="lazy" decoding="async" />
        )}
      </Link>

      <div className={styles.content}>
        <div className={styles.productHeader}>
          <div>
            <p className={styles.category}>{item.tagline}</p>

            <Link to={productUrl} className={styles.productName}>
              <h2>{item.productName}</h2>
            </Link>
          </div>

          <button
            type="button"
            className={styles.removeIcon}
            aria-label={`Remove ${item.productName}, ${item.finishName}, ${item.materialName}`}
            onClick={() => removeItem(item.id)}
          >
            <Trash2 size={17} strokeWidth={1.6} />
          </button>
        </div>

        <div className={styles.configuration}>
          <span className={styles.finish}>
            <span
              className={styles.swatch}
              style={{ backgroundColor: item.finishHex }}
              aria-hidden="true"
            />

            {item.finishName}
          </span>

          <span className={styles.material}>{item.materialName}</span>
        </div>

        <p className={styles.unitPrice}>{formatPrice(unitPrice, item.currency)} each</p>

        {!item.isPurchasable && (
          <p role="alert">This quantity or configuration is currently unavailable.</p>
        )}

        <div className={styles.bottom}>
          <div
            className={styles.quantity}
            role="group"
            aria-label={`Quantity for ${item.productName}`}
          >
            <button
              type="button"
              aria-label={`Decrease ${item.productName} quantity`}
              disabled={item.quantity <= 1}
              onClick={() => setQuantity(item.id, item.quantity - 1)}
            >
              <Minus size={16} />
            </button>

            <span className={styles.quantityValue} aria-live="polite">
              {item.quantity}
            </span>

            <button
              type="button"
              aria-label={`Increase ${item.productName} quantity`}
              disabled={item.quantity >= MAX_QUANTITY || !item.isPurchasable}
              onClick={() => setQuantity(item.id, item.quantity + 1)}
            >
              <Plus size={16} />
            </button>
          </div>

          <span className={styles.lineTotal}>{formatPrice(lineTotal, item.currency)}</span>
        </div>
      </div>
    </article>
  )
}
