import { Minus, Plus, Trash2 } from 'lucide-react'
import { Link } from 'react-router'

import { finishes, getProductById, materials } from '@/data/products'
import { getProductFinishMedia } from '@/data/productFinishMedia'
import { formatPrice } from '@/lib/format'
import { useBagStore } from '@/stores/useBagStore'
import type { BagItem } from '@/types/bag'

import { getBagItemTotal, getBagItemUnitPrice } from '../../utils/bagTotals'

import styles from './BagItemCard.module.css'

interface BagItemCardProps {
  item: BagItem
}

const MAX_QUANTITY = 99

export default function BagItemCard({ item }: BagItemCardProps) {
  const setQuantity = useBagStore((state) => state.setQuantity)
  const removeItem = useBagStore((state) => state.removeItem)

  const product = getProductById(item.productId)

  if (
    !product ||
    !product.finishes.includes(item.finishId) ||
    !product.materials.includes(item.materialId)
  ) {
    return (
      <article className={styles.unavailable}>
        <p>This configuration is no longer available.</p>

        <button type="button" className={styles.removeButton} onClick={() => removeItem(item.id)}>
          Remove item
        </button>
      </article>
    )
  }

  const finish = finishes[item.finishId]
  const material = materials[item.materialId]
  const media = getProductFinishMedia(product.id, item.finishId)

  const unitPrice = getBagItemUnitPrice(item)
  const lineTotal = getBagItemTotal(item)

  const configurationQuery = new URLSearchParams({
    finish: item.finishId,
    material: item.materialId,
  }).toString()

  const productUrl = `/product/${product.slug}?${configurationQuery}`

  return (
    <article className={styles.card}>
      <Link to={productUrl} className={styles.imageLink} aria-label={`View ${product.name}`}>
        <img src={media.src} alt={media.alt} className={styles.image} loading="lazy" />
      </Link>

      <div className={styles.content}>
        <div className={styles.productHeader}>
          <div>
            <p className={styles.category}>{product.tagline}</p>

            <Link to={productUrl} className={styles.productName}>
              <h2>{product.name}</h2>
            </Link>
          </div>

          <button
            type="button"
            className={styles.removeIcon}
            aria-label={`Remove ${product.name}, ${finish.name}, ${material.name}`}
            onClick={() => removeItem(item.id)}
          >
            <Trash2 size={17} strokeWidth={1.6} />
          </button>
        </div>

        <div className={styles.configuration}>
          <span className={styles.finish}>
            <span
              className={styles.swatch}
              style={{ backgroundColor: finish.hex }}
              aria-hidden="true"
            />

            {finish.name}
          </span>

          <span className={styles.material}>{material.name}</span>
        </div>

        <p className={styles.unitPrice}>{formatPrice(unitPrice)} each</p>

        <div className={styles.bottom}>
          <div
            className={styles.quantity}
            role="group"
            aria-label={`Quantity for ${product.name}, ${finish.name}, ${material.name}`}
          >
            <button
              type="button"
              aria-label={`Decrease ${product.name} quantity`}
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
              aria-label={`Increase ${product.name} quantity`}
              disabled={item.quantity >= MAX_QUANTITY}
              onClick={() => setQuantity(item.id, item.quantity + 1)}
            >
              <Plus size={16} />
            </button>
          </div>

          <span className={styles.lineTotal}>{formatPrice(lineTotal)}</span>
        </div>
      </div>
    </article>
  )
}
