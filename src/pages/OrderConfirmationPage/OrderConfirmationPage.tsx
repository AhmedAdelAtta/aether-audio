import { useEffect, useRef, useState } from 'react'

import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clipboard,
  Package,
  ShoppingBag,
  Truck,
} from 'lucide-react'

import { motion, useReducedMotion } from 'motion/react'
import { useLocation, useParams } from 'react-router'

import { ButtonLink } from '@/components/ui/Button/Button'
import { formatPrice } from '@/lib/format'

import { getOrderReceipt, isOrderReceipt } from '@/features/checkout/utils/orderReceipt'

import styles from './OrderConfirmationPage.module.css'

export default function OrderConfirmationPage() {
  const { reference = '' } = useParams()
  const location = useLocation()

  const reducedMotion = useReducedMotion()

  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle')

  const headingRef = useRef<HTMLHeadingElement>(null)

  const state = location.state as {
    receipt?: unknown
  } | null

  const navigationReceipt = state?.receipt

  const storedReceipt = getOrderReceipt(reference)

  const receipt =
    storedReceipt ??
    (isOrderReceipt(navigationReceipt) && navigationReceipt.reference === reference
      ? navigationReceipt
      : null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [reference])

  useEffect(() => {
    if (copyStatus === 'idle') return

    const timer = window.setTimeout(() => {
      setCopyStatus('idle')
    }, 2500)

    return () => window.clearTimeout(timer)
  }, [copyStatus])

  async function copyReference() {
    if (!receipt) return

    try {
      await navigator.clipboard.writeText(receipt.reference)

      setCopyStatus('copied')
    } catch {
      setCopyStatus('failed')
    }
  }

  if (!receipt) {
    return (
      <section className={styles.page}>
        <div className="container">
          <div className={styles.unavailable}>
            <Package size={48} strokeWidth={1.3} />

            <h1 ref={headingRef} tabIndex={-1}>
              Order unavailable.
            </h1>

            <p>This order reference could not be found in the current browser session.</p>

            <ButtonLink to="/collection" variant="primary">
              Explore collection
              <ArrowUpRight size={18} />
            </ButtonLink>
          </div>
        </div>
      </section>
    )
  }

  const orderDate = new Intl.DateTimeFormat('en-US', {
    dateStyle: 'long',
  }).format(new Date(receipt.createdAt))

  return (
    <section className={styles.page}>
      <div className="container">
        <motion.header
          className={styles.hero}
          initial={reducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reducedMotion ? 0 : 0.5,
          }}
        >
          <motion.div
            className={styles.successIcon}
            initial={reducedMotion ? false : { opacity: 0, scale: 0.8 }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            transition={{
              duration: reducedMotion ? 0 : 0.5,
            }}
          >
            <CheckCircle2 size={48} strokeWidth={1.3} />
          </motion.div>

          <p className={styles.eyebrow}>Order confirmed</p>

          <h1 ref={headingRef} tabIndex={-1}>
            Sound <span>awaits.</span>
          </h1>

          <p className={styles.description}>
            Your AETHER system has been configured and your simulated order is complete.
          </p>

          <div className={styles.reference}>
            <div>
              <span className={styles.referenceLabel}>Order reference</span>

              <strong>{receipt.reference}</strong>
            </div>

            <button
              type="button"
              className={styles.copyButton}
              onClick={copyReference}
              aria-label="Copy order reference"
            >
              {copyStatus === 'copied' ? <Check size={18} /> : <Clipboard size={18} />}
            </button>
          </div>

          <p className={styles.copyStatus} role="status">
            {copyStatus === 'copied' && 'Order reference copied.'}

            {copyStatus === 'failed' && 'Unable to copy. You can select the reference manually.'}
          </p>
        </motion.header>

        <motion.div
          className={styles.details}
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reducedMotion ? 0 : 0.5,
            delay: reducedMotion ? 0 : 0.15,
          }}
        >
          <div className={styles.receipt}>
            <div className={styles.receiptHeader}>
              <div>
                <h2>Your order.</h2>
                <p>{orderDate}</p>
              </div>

              <ShoppingBag size={25} strokeWidth={1.4} />
            </div>

            <div className={styles.listHeader}>
              <span>Product</span>
              <span>Total</span>
            </div>

            <div className={styles.items}>
              {receipt.items.map((item) => (
                <article key={item.id} className={styles.item}>
                  <div>
                    <h3>{item.productName}</h3>

                    <p>
                      {item.finishName}
                      {' / '}
                      {item.materialName}
                    </p>

                    <small>
                      {item.quantity} × {formatPrice(item.unitPrice)}
                    </small>
                  </div>

                  <strong>{formatPrice(item.lineTotal)}</strong>
                </article>
              ))}
            </div>

            <div className={styles.totals}>
              <div className={styles.totalRow}>
                <span>Subtotal</span>

                <strong>{formatPrice(receipt.subtotal)}</strong>
              </div>

              <div className={styles.totalRow}>
                <span>{receipt.deliveryName}</span>

                <strong>
                  {receipt.shipping === 0 ? 'Complimentary' : formatPrice(receipt.shipping)}
                </strong>
              </div>

              <div className={styles.finalTotal}>
                <span>Total</span>

                <strong>{formatPrice(receipt.total)}</strong>
              </div>
            </div>
          </div>

          <div className={styles.side}>
            <div className={styles.deliveryCard}>
              <Truck size={28} strokeWidth={1.4} />

              <h2>Delivery.</h2>

              <p>{receipt.deliveryName}</p>
              <strong>{receipt.deliveryEstimate}</strong>

              <small>Illustrative delivery estimate only.</small>
            </div>

            <div className={styles.demoCard}>
              <h2>Demo order complete.</h2>

              <p>
                This is an interactive concept store. No payment was collected, no confirmation
                email was sent, and no products will be shipped.
              </p>
            </div>
          </div>
        </motion.div>

        <div className={styles.actions}>
          <ButtonLink to="/collection" variant="primary">
            Continue exploring
            <ArrowUpRight size={18} />
          </ButtonLink>

          <ButtonLink to="/" variant="secondary">
            Return home
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}
