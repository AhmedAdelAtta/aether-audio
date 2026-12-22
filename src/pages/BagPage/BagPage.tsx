import { ArrowLeft, ArrowRight, ArrowUpRight, ShoppingBag } from 'lucide-react'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { Link } from 'react-router'

import { ButtonLink } from '@/components/ui/Button/Button'
import { getProductById } from '@/data/products'
import { useBagStore } from '@/stores/useBagStore'

import BagItemCard from '@/features/bag/components/BagItemCard/BagItemCard'
import OrderSummary from '@/features/bag/components/OrderSummary/OrderSummary'
import { getBagTotals } from '@/features/bag/utils/bagTotals'

import styles from './BagPage.module.css'

export default function BagPage() {
  const items = useBagStore((state) => state.items)
  const reducedMotion = useReducedMotion()

  const totals = getBagTotals(items)

  const hasItems = items.length > 0

  const hasUnavailableItems = items.some((item) => {
    const product = getProductById(item.productId)

    return (
      !product ||
      !product.finishes.includes(item.finishId) ||
      !product.materials.includes(item.materialId)
    )
  })

  return (
    <section className={styles.page}>
      <div className="container">
        <motion.header
          className={styles.header}
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <Link to="/collection" className={styles.backLink}>
            <ArrowLeft size={16} />
            Continue shopping
          </Link>

          <div className={styles.titleRow}>
            <h1>
              Your <span>bag.</span>
            </h1>

            {hasItems && (
              <span className={styles.itemCount}>
                {totals.quantity} {totals.quantity === 1 ? 'item' : 'items'}
              </span>
            )}
          </div>

          {hasItems && (
            <p className={styles.description}>
              Review your selections before continuing to checkout.
            </p>
          )}
        </motion.header>

        {hasItems ? (
          <div className={styles.layout}>
            <div className={styles.items}>
              <div className={styles.listHeader}>
                <span>Product</span>
                <span>Total</span>
              </div>

              <AnimatePresence initial={false}>
                {items.map((item) => (
                  <motion.div
                    key={item.id}
                    layout={!reducedMotion}
                    initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -16 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.25,
                    }}
                  >
                    <BagItemCard item={item} />
                  </motion.div>
                ))}
              </AnimatePresence>

              <Link to="/collection" className={styles.continueLink}>
                Explore more products
                <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className={styles.summaryWrapper}>
              <OrderSummary
                {...totals}
                action={
                  hasUnavailableItems ? (
                    <p className={styles.warning} role="alert">
                      Remove unavailable items before continuing.
                    </p>
                  ) : (
                    <ButtonLink to="/checkout" variant="primary">
                      Continue to checkout
                      <ArrowRight size={18} />
                    </ButtonLink>
                  )
                }
              />
            </div>
          </div>
        ) : (
          <motion.div
            className={styles.empty}
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <div className={styles.emptyIcon}>
              <ShoppingBag size={36} strokeWidth={1.2} />
            </div>

            <h2>Your bag is currently empty.</h2>

            <p>Explore the collection and discover the sound that feels like you.</p>

            <div className={styles.emptyActions}>
              <ButtonLink to="/collection" variant="primary">
                Explore collection
                <ArrowUpRight size={18} />
              </ButtonLink>

              <ButtonLink to="/studio" variant="secondary">
                Visit AETHER Studio
              </ButtonLink>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  )
}
