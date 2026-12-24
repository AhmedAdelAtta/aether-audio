import { ArrowUpRight, Plus, RotateCcw } from 'lucide-react'

import { ButtonLink } from '@/components/ui/Button/Button'
import Reveal from '@/components/ui/Reveal/Reveal'
import PageLoader from '@/components/ui/PageLoader/PageLoader'

import ComparisonTable from '@/features/comparison/components/ComparisonTable/ComparisonTable'

import useComparison from '@/features/comparison/hooks/useComparison'

import { MIN_COMPARE_PRODUCTS } from '@/features/collection/utils/collection'

import styles from './ComparePage.module.css'

export default function ComparePage() {
  const {
    selectedProducts,
    availableProducts,
    visibleRows,
    differenceCount,
    differencesOnly,

    catalogueCount,
    selectedCount,
    canAddProduct,

    isLoading,
    error,
    retry,

    replaceProduct,
    addProduct,
    removeProduct,
    setDifferencesOnly,
    resetComparison,
  } = useComparison()

  const canCompare = catalogueCount >= MIN_COMPARE_PRODUCTS

  return (
    <>
      <section className={styles.hero} aria-labelledby="compare-title">
        <div className={styles.container}>
          <Reveal>
            <p className={styles.eyebrow}>Compare models</p>

            <h1 id="compare-title">
              Sound is <span>personal.</span>
            </h1>

            <p className={styles.description}>
              Every listening experience is different. Find the AETHER that fits yours.
            </p>
          </Reveal>
        </div>
      </section>

      <section
        className={styles.comparison}
        aria-label="Compare AETHER products"
        aria-busy={isLoading}
      >
        <div className={styles.container}>
          <div className={styles.toolbar}>
            <div className={styles.toolbarInfo}>
              <h2>Compare products.</h2>

              <p className={styles.summary} aria-live="polite">
                {isLoading
                  ? 'Loading product comparison...'
                  : error
                    ? 'Comparison unavailable'
                    : !canCompare
                      ? `${catalogueCount} published products available`
                      : `${selectedCount} products · ${differenceCount} ${
                          differenceCount === 1 ? 'difference' : 'differences'
                        }`}
              </p>
            </div>

            {!isLoading && !error && canCompare && (
              <div className={styles.actions}>
                <label className={styles.toggle}>
                  <input
                    type="checkbox"
                    checked={differencesOnly}
                    onChange={(event) => setDifferencesOnly(event.target.checked)}
                  />

                  <span className={styles.switch} aria-hidden="true" />

                  <span>Differences only</span>
                </label>

                {canAddProduct &&
                  availableProducts.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      className={styles.addProduct}
                      onClick={() => addProduct(product.slug)}
                    >
                      <Plus size={16} aria-hidden="true" />
                      Add {product.name}
                    </button>
                  ))}

                <button type="button" className={styles.reset} onClick={resetComparison}>
                  <RotateCcw size={16} aria-hidden="true" />
                  Reset
                </button>
              </div>
            )}
          </div>

          {isLoading ? (
            <PageLoader label="Loading comparison" />
          ) : error ? (
            <div
              role="alert"
              style={{
                paddingBlock: '64px',
                textAlign: 'center',
              }}
            >
              <h3>Unable to load comparison.</h3>

              <p>{error}</p>

              <button type="button" className={styles.addProduct} onClick={retry}>
                <RotateCcw size={16} />
                Try again
              </button>
            </div>
          ) : !canCompare ? (
            <div
              style={{
                paddingBlock: '64px',
                textAlign: 'center',
              }}
            >
              <h3>More products are coming.</h3>

              <p>At least two published products are required for comparison.</p>

              <ButtonLink to="/collection">
                Explore collection
                <ArrowUpRight size={18} />
              </ButtonLink>
            </div>
          ) : (
            <>
              <p className={styles.legend}>
                <span className={styles.legendDot} aria-hidden="true" />
                Specifications that differ between the selected products
              </p>

              <ComparisonTable
                products={selectedProducts}
                availableProducts={availableProducts}
                rows={visibleRows}
                onReplace={replaceProduct}
                onRemove={removeProduct}
              />
            </>
          )}
        </div>
      </section>

      <section className={styles.closing} aria-labelledby="compare-closing-title">
        <Reveal className={styles.closingContent}>
          <h2 id="compare-closing-title">Your sound. Your choice.</h2>

          <ButtonLink to="/collection">
            Explore collection
            <ArrowUpRight size={18} />
          </ButtonLink>
        </Reveal>
      </section>
    </>
  )
}
