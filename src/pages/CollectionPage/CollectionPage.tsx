import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { SearchX } from 'lucide-react'

import { products } from '@/data/products'
import ProductCard from '@/components/ui/ProductCard/ProductCard'
import Reveal from '@/components/ui/Reveal/Reveal'

import CollectionToolbar from '@/features/collection/components/CollectionToolbar'
import CompareTray from '@/features/collection/components/CompareTray'
import useCollectionFilters from '@/features/collection/hooks/useCollectionFilters'

import { filterProducts, MAX_COMPARE_PRODUCTS } from '@/features/collection/utils/collection'

import styles from './CollectionPage.module.css'

export default function CollectionPage() {
  const reduceMotion = useReducedMotion()

  const {
    filters,
    comparisonIds,
    hasActiveFilters,
    setCategory,
    setSearch,
    setSort,
    resetFilters,
    toggleComparison,
    clearComparison,
  } = useCollectionFilters()

  const visibleProducts = filterProducts(products, filters)

  const comparedProducts = comparisonIds.flatMap((id) => {
    const product = products.find((item) => item.id === id)

    return product ? [product] : []
  })

  return (
    <>
      <section className={styles.hero} aria-labelledby="collection-title">
        <div className={styles.container}>
          <Reveal>
            <p className={styles.eyebrow}>The collection</p>

            <h1 id="collection-title">
              Find your
              <span> frequency.</span>
            </h1>

            <p className={styles.description}>
              Three distinct listening experiences. One uncompromising approach to sound.
            </p>
          </Reveal>
        </div>
      </section>

      <section
        className={`${styles.catalogue} ${comparisonIds.length ? styles.withComparison : ''}`}
        aria-label="Audio products"
      >
        <div className={styles.container}>
          <CollectionToolbar
            filters={filters}
            productCount={visibleProducts.length}
            hasActiveFilters={hasActiveFilters}
            onCategoryChange={setCategory}
            onSearchChange={setSearch}
            onSortChange={setSort}
            onReset={resetFilters}
          />

          {visibleProducts.length > 0 ? (
            <div className={styles.grid}>
              <AnimatePresence mode="popLayout" initial={false}>
                {visibleProducts.map((product) => {
                  const isSelected = comparisonIds.includes(product.id)

                  const isDisabled = comparisonIds.length >= MAX_COMPARE_PRODUCTS && !isSelected

                  return (
                    <motion.div
                      key={product.id}
                      layout={!reduceMotion}
                      className={styles.item}
                      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                      }}
                      exit={{
                        opacity: 0,
                        y: reduceMotion ? 0 : -12,
                      }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.28,
                        ease: 'easeOut',
                      }}
                    >
                      <ProductCard product={product} />

                      <label
                        className={`${styles.compareOption} ${isSelected ? styles.selected : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          disabled={isDisabled}
                          aria-label={`Compare ${product.name}`}
                          onChange={() => toggleComparison(product.id)}
                        />

                        <span>{isSelected ? 'Added to comparison' : 'Compare product'}</span>
                      </label>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>
          ) : (
            <div className={styles.empty}>
              <SearchX size={42} strokeWidth={1} aria-hidden="true" />

              <h2>No products found.</h2>

              <p>Try a different search or reset your filters to explore the collection.</p>

              <button type="button" onClick={resetFilters}>
                Reset filters
              </button>
            </div>
          )}
        </div>
      </section>

      <AnimatePresence>
        {comparedProducts.length > 0 && (
          <CompareTray
            key="comparison-tray"
            products={comparedProducts}
            onRemove={toggleComparison}
            onClear={clearComparison}
          />
        )}
      </AnimatePresence>
    </>
  )
}
