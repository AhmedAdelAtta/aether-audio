import { ChevronRight, ArrowUpRight } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { getProductBySlug, products } from '@/data/products'

import type { Product, ProductCategory } from '@/types/product'

import ProductGallery from '@/features/product/components/ProductGallery/ProductGallery'
import ProductCard from '@/components/ui/ProductCard/ProductCard'
import { ButtonLink } from '@/components/ui/Button/Button'
import Reveal from '@/components/ui/Reveal/Reveal'

import styles from './ProductPage.module.css'
import ProductPurchase from '@/features/product/components/ProductPurchase/ProductPurchase'

const categoryLabels: Record<ProductCategory, string> = {
  wireless: 'Wireless headphones',
  studio: 'Studio headphones',
  earbuds: 'Wireless earbuds',
}

function ProductDetails({ product }: { product: Product }) {
  const relatedProducts = products.filter((item) => item.id !== product.id)

  const specifications = [
    {
      label: 'Battery life',
      value: product.specifications.batteryLife,
    },
    {
      label: 'Connectivity',
      value: product.specifications.connectivity,
    },
    {
      label: 'Audio drivers',
      value: product.specifications.driverSize,
    },
    {
      label: 'Noise cancellation',
      value: product.specifications.noiseCancellation ? 'Yes' : 'No',
    },
    {
      label: 'Weight',
      value: product.specifications.weight,
    },
  ]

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
            <ProductGallery productId={product.id} />

            <Reveal className={styles.details}>
              <p className={styles.category}>{categoryLabels[product.category]}</p>

              <h1>{product.name}</h1>

              <p className={styles.tagline}>{product.tagline}</p>

              <ProductPurchase product={product} />
            </Reveal>
          </div>
        </div>
      </section>

      <section className={styles.specifications} aria-labelledby="specifications-title">
        <div className={styles.container}>
          <Reveal>
            <h2 id="specifications-title">Engineered for sound.</h2>
          </Reveal>

          <dl className={styles.specificationList}>
            {specifications.map(({ label, value }) => (
              <div key={label} className={styles.specification}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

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
    </>
  )
}

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>()

  const product = getProductBySlug(slug ?? '')

  if (!product) {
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

  return <ProductDetails key={product.id} product={product} />
}
