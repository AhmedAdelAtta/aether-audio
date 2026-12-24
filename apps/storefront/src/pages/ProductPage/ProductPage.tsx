import { useCallback } from 'react'

import { ChevronRight, ArrowUpRight } from 'lucide-react'
import { Link, useParams } from 'react-router'

import type { CatalogueProductDetail, CatalogueSpecification } from '@aether/shared'

import { catalogueApi } from '@/services/catalogue'
import { ApiError } from '@/services/api'

import useCatalogueQuery from '@/hooks/useCatalogueQuery'
import useCatalogueConfiguration from '@/hooks/useCatalogueConfiguration'

import ProductGallery from '@/features/product/components/ProductGallery/ProductGallery'
import ProductPurchase from '@/features/product/components/ProductPurchase/ProductPurchase'
import ProductCard from '@/components/ui/ProductCard/ProductCard'
import { ButtonLink } from '@/components/ui/Button/Button'
import Reveal from '@/components/ui/Reveal/Reveal'

import styles from './ProductPage.module.css'

function formatSpecification(specification: CatalogueSpecification): string {
  if (specification.valueType === 'BOOLEAN') {
    return specification.value ? 'Yes' : 'No'
  }

  return [String(specification.value), specification.unit].filter(Boolean).join(' ')
}

function ProductDetails({ product }: { product: CatalogueProductDetail }) {
  const configuration = useCatalogueConfiguration(product)

  const loadRelatedProducts = useCallback(
    async (signal: AbortSignal) => {
      const response = await catalogueApi.getProducts({ limit: 3 }, signal)

      return response.data.filter((item) => item.id !== product.id).slice(0, 2)
    },
    [product.id],
  )

  const relatedQuery = useCatalogueQuery(`related:${product.slug}`, loadRelatedProducts)

  const relatedProducts = relatedQuery.data ?? []

  return (
    <>
      <section className={styles.section}>
        <div className={styles.container}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link to="/">Home</Link>

            <ChevronRight size={14} aria-hidden="true" />

            <Link to="/collection">Collection</Link>

            <ChevronRight size={14} aria-hidden="true" />

            <span aria-current="page">{product.name}</span>
          </nav>

          <div className={styles.layout}>
            <ProductGallery product={product} finishId={configuration.finishId} />

            <Reveal className={styles.details}>
              <p className={styles.category}>{product.category.name}</p>

              <h1>{product.name}</h1>

              {product.tagline && <p className={styles.tagline}>{product.tagline}</p>}

              <ProductPurchase product={product} configuration={configuration} />
            </Reveal>
          </div>
        </div>
      </section>

      {product.specifications.length > 0 && (
        <section className={styles.specifications} aria-labelledby="specifications-title">
          <div className={styles.container}>
            <Reveal>
              <h2 id="specifications-title">Engineered for sound.</h2>
            </Reveal>

            <dl className={styles.specificationList}>
              {product.specifications.map((specification) => (
                <div key={specification.id} className={styles.specification}>
                  <dt>{specification.label}</dt>

                  <dd>{formatSpecification(specification)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {relatedProducts.length > 0 && (
        <section className={styles.related} aria-labelledby="related-products-title">
          <div className={styles.container}>
            <Reveal className={styles.relatedHeading}>
              <h2 id="related-products-title">Explore the collection.</h2>

              <ButtonLink to="/collection" variant="secondary">
                View all products
                <ArrowUpRight size={18} />
              </ButtonLink>
            </Reveal>

            <div className={styles.relatedGrid}>
              {relatedProducts.map((item, index) => (
                <Reveal key={item.id} delay={index * 0.1}>
                  <ProductCard product={item} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>()

  const loadProduct = useCallback(
    async (signal: AbortSignal) => {
      if (!slug) return null

      try {
        return await catalogueApi.getProduct(slug, signal)
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          return null
        }

        throw error
      }
    },
    [slug],
  )

  const query = useCatalogueQuery(`product:${slug ?? ''}`, loadProduct)

  if (query.isLoading) {
    return (
      <section className={styles.notFound} role="status">
        <h1>Loading product.</h1>
        <p>Retrieving the latest product information.</p>
      </section>
    )
  }

  if (query.error) {
    return (
      <section className={styles.notFound} role="alert">
        <h1>Unable to load product.</h1>

        <p>{query.error}</p>

        <button type="button" onClick={query.retry}>
          Try again
        </button>
      </section>
    )
  }

  if (!query.data) {
    return (
      <section className={styles.notFound}>
        <h1>Product not found.</h1>

        <p>The product you are looking for is unavailable.</p>

        <ButtonLink to="/collection">
          Explore the collection
          <ArrowUpRight size={18} />
        </ButtonLink>
      </section>
    )
  }

  return <ProductDetails key={query.data.id} product={query.data} />
}
