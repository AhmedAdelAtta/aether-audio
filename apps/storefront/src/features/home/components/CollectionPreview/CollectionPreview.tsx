import { ArrowUpRight } from 'lucide-react'

import { products } from '@/data/products'
import { ButtonLink } from '@/components/ui/Button/Button'
import ProductCard from '@/components/ui/ProductCard/ProductCard'
import Reveal from '@/components/ui/Reveal/Reveal'

import styles from './CollectionPreview.module.css'

export default function CollectionPreview() {
  return (
    <section className={styles.section} aria-labelledby="collection-preview-title">
      <div className={styles.container}>
        <Reveal>
          <div className={styles.header}>
            <div>
              <p className={styles.eyebrow}>The collection</p>

              <h2 id="collection-preview-title">Different by design.</h2>

              <p className={styles.description}>
                Three ways to experience sound. Find the one that feels like you.
              </p>
            </div>

            <ButtonLink to="/collection" variant="secondary">
              View collection
              <ArrowUpRight size={18} />
            </ButtonLink>
          </div>
        </Reveal>

        <div className={styles.grid}>
          {products.map((product, index) => (
            <Reveal key={product.id} delay={index * 0.12} className={styles.item}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
