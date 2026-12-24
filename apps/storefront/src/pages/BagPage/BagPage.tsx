import { ArrowLeft, ArrowRight, ArrowUpRight, ShoppingBag, LoaderCircle } from 'lucide-react'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { Link } from 'react-router'

import { ButtonLink } from '@/components/ui/Button/Button'
import useResolvedBag from '@/hooks/useResolvedBag'

import BagItemCard from '@/features/bag/components/BagItemCard/BagItemCard'
import OrderSummary from '@/features/bag/components/OrderSummary/OrderSummary'
import { getBagTotals } from '@/features/bag/utils/bagTotals'

import styles from './BagPage.module.css'

export default function BagPage() {
  const { items, storedItems, isLoading, error, retry, hasUnavailableItems } = useResolvedBag()

  const reducedMotion = useReducedMotion()

  const totals = getBagTotals(items)

  const hasItems = storedItems.length > 0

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

            {hasItems && !isLoading && !error && (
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

        {hasItems && isLoading ? (
          <div className={styles.empty} role="status">
            <LoaderCircle size={36} strokeWidth={1.5} />
            <h2>Updating your bag.</h2>
            <p>Checking current prices and availability.</p>
          </div>
        ) : hasItems && error ? (
          <div className={styles.empty} role="alert">
            <h2>Unable to load your bag.</h2>

            <p>We couldn't verify the latest product prices. Your selections have been saved.</p>

            <button type="button" className={styles.continueLink} onClick={retry}>
              Try again
            </button>
          </div>
        ) : hasItems ? (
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
              {hasUnavailableItems ? (
                <p className={styles.warning} role="alert">
                  Adjust or remove unavailable items before continuing.
                </p>
              ) : (
                <OrderSummary
                  {...totals}
                  action={
                    <ButtonLink to="/checkout" variant="primary">
                      Continue to checkout
                      <ArrowRight size={18} />
                    </ButtonLink>
                  }
                />
              )}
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
