import { ArrowUpRight, PackageCheck, Truck } from 'lucide-react'

import type { ReactNode } from 'react'

import { formatPrice } from '@/lib/format'

import styles from './OrderSummary.module.css'

interface OrderSummaryProps {
  quantity: number
  subtotal: number
  shipping: number
  total: number
  shippingLabel?: string
  action?: ReactNode
}

export default function OrderSummary({
  quantity,
  subtotal,
  shipping,
  total,
  shippingLabel = 'Standard delivery',
  action,
}: OrderSummaryProps) {
  return (
    <aside className={styles.summary} aria-label="Order summary">
      <h2 className={styles.heading}>Order summary.</h2>

      <div className={styles.rows}>
        <div className={styles.row}>
          <span>
            Subtotal ({quantity} {quantity === 1 ? 'item' : 'items'})
          </span>

          <span>{formatPrice(subtotal)}</span>
        </div>

        <div className={styles.row}>
          <span>{shippingLabel}</span>

          <span className={shipping === 0 ? styles.shipping : undefined}>
            {shipping === 0 ? 'Complimentary' : formatPrice(shipping)}
          </span>
        </div>
      </div>

      <div className={styles.total} aria-live="polite">
        <span>Total</span>
        <strong>{formatPrice(total)}</strong>
      </div>

      <p className={styles.priceNote}>All prices in USD.</p>

      {action && <div className={styles.action}>{action}</div>}

      <div className={styles.benefits}>
        <div className={styles.benefit}>
          <Truck size={18} strokeWidth={1.5} />
          <span>Complimentary standard delivery available</span>
        </div>

        <div className={styles.benefit}>
          <PackageCheck size={18} strokeWidth={1.5} />
          <span>Carefully packaged for delivery</span>
        </div>
      </div>

      <p className={styles.demoNote}>
        <ArrowUpRight size={13} aria-hidden="true" />
        AETHER is a fictional brand. No real payment will be processed.
      </p>
    </aside>
  )
}
