import { useCallback } from 'react'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { SearchX, LoaderCircle, AlertCircle } from 'lucide-react'

import type { CatalogueProductSummary, CatalogueProductQuery } from '@aether/shared'

import ProductCard from '@/components/ui/ProductCard/ProductCard'
import Reveal from '@/components/ui/Reveal/Reveal'

import CollectionToolbar from '@/features/collection/components/CollectionToolbar'
import CompareTray from '@/features/collection/components/CompareTray'

import useCollectionFilters from '@/features/collection/hooks/useCollectionFilters'
import useCatalogueQuery from '@/hooks/useCatalogueQuery'

import { MAX_COMPARE_PRODUCTS } from '@/features/collection/utils/collection'

import { catalogueApi } from '@/services/catalogue'
import { ApiError } from '@/services/api'

import styles from './CollectionPage.module.css'

async function loadProducts(
  filters: CatalogueProductQuery,
  signal: AbortSignal,
): Promise<CatalogueProductSummary[]> {
  const firstPage = await catalogueApi.getProducts(
    {
      ...filters,
      page: 1,
      limit: 100,
    },
    signal,
  )

  const products = [...firstPage.data]

  for (let page = 2; page <= firstPage.meta.totalPages; page += 1) {
    const response = await catalogueApi.getProducts(
      {
        ...filters,
        page,
        limit: 100,
      },
      signal,
    )

    products.push(...response.data)
  }

  return products
}

function loadCategories(signal: AbortSignal) {
  return catalogueApi.getCategories(signal)
}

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

  const { category, search, sort } = filters

  const productQueryKey = JSON.stringify({
    category,
    search,
    sort,
  })

  const fetchProducts = useCallback(
    (signal: AbortSignal) =>
      loadProducts(
        {
          ...(category !== 'all' ? { category } : {}),
          ...(search.trim() ? { search: search.trim() } : {}),
          sort,
        },
        signal,
      ),
    [category, search, sort],
  )

  const productsQuery = useCatalogueQuery(productQueryKey, fetchProducts)

  const categoriesQuery = useCatalogueQuery('collection-categories', loadCategories)

  const comparisonKey = comparisonIds.join(',')

  const fetchComparedProducts = useCallback(
    async (signal: AbortSignal): Promise<CatalogueProductSummary[]> => {
      if (!comparisonKey) return []

      const slugs = comparisonKey.split(',')

      const results = await Promise.all(
        slugs.map(async (slug) => {
          try {
            return await catalogueApi.getProduct(slug, signal)
          } catch (error) {
            if (error instanceof ApiError && error.status === 404) {
              return null
            }

            throw error
          }
        }),
      )

      return results.filter((product): product is NonNullable<typeof product> => product !== null)
    },
    [comparisonKey],
  )

  const comparisonQuery = useCatalogueQuery(comparisonKey, fetchComparedProducts)

  const visibleProducts = productsQuery.data ?? []
  const categories = categoriesQuery.data ?? []
  const comparedProducts = comparisonQuery.data ?? []

  const comparisonUnavailable =
    !comparisonQuery.isLoading &&
    !comparisonQuery.error &&
    comparedProducts.length < comparisonIds.length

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
              Distinct listening experiences. One uncompromising approach to sound.
            </p>
          </Reveal>
        </div>
      </section>

      <section
        className={`${styles.catalogue} ${comparisonIds.length ? styles.withComparison : ''}`}
        aria-label="Audio products"
        aria-busy={productsQuery.isLoading}
      >
        <div className={styles.container}>
          <CollectionToolbar
            categories={categories}
            filters={filters}
            productCount={visibleProducts.length}
            isLoading={productsQuery.isLoading}
            hasActiveFilters={hasActiveFilters}
            onCategoryChange={setCategory}
            onSearchChange={setSearch}
            onSortChange={setSort}
            onReset={resetFilters}
          />

          {categoriesQuery.error && (
            <div role="alert" style={{ paddingBlock: '1rem' }}>
              <p>Unable to load product categories.</p>

              <button type="button" onClick={categoriesQuery.retry}>
                Retry categories
              </button>
            </div>
          )}

          {comparisonQuery.error && (
            <div role="alert" style={{ paddingBlock: '1rem' }}>
              <p>Unable to load selected comparison products.</p>

              <button type="button" onClick={comparisonQuery.retry}>
                Retry comparison
              </button>

              {' · '}

              <button type="button" onClick={clearComparison}>
                Clear selection
              </button>
            </div>
          )}

          {comparisonUnavailable && (
            <div role="status" style={{ paddingBlock: '1rem' }}>
              <p>One or more selected products are no longer available.</p>

              <button type="button" onClick={clearComparison}>
                Clear comparison
              </button>
            </div>
          )}

          {productsQuery.isLoading ? (
            <div className={styles.empty} role="status">
              <motion.div
                animate={reduceMotion ? undefined : { rotate: 360 }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  ease: 'linear',
                }}
              >
                <LoaderCircle size={42} strokeWidth={1} aria-hidden="true" />
              </motion.div>

              <h2>Loading the collection.</h2>

              <p>Discover your next listening experience.</p>
            </div>
          ) : productsQuery.error ? (
            <div className={styles.empty} role="alert">
              <AlertCircle size={42} strokeWidth={1} aria-hidden="true" />

              <h2>Unable to load the collection.</h2>

              <p>{productsQuery.error}</p>

              <button type="button" onClick={productsQuery.retry}>
                Try again
              </button>
            </div>
          ) : visibleProducts.length > 0 ? (
            <div className={styles.grid}>
              <AnimatePresence mode="popLayout" initial={false}>
                {visibleProducts.map((product) => {
                  const isSelected = comparisonIds.includes(product.slug)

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
                          onChange={() => toggleComparison(product.slug)}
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
