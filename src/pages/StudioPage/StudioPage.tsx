import { useState } from 'react'

import { ArrowUpRight, Layers, Pause, RotateCw } from 'lucide-react'

import { finishes, materials, getProductById } from '@/data/products'

import type { Product } from '@/types/product'

import { formatPrice } from '@/lib/format'

import ProductViewer from '@/features/configurator/components/ProductViewer'

import { ButtonLink } from '@/components/ui/Button/Button'

import useProductConfiguration from '@/hooks/useProductConfiguration'

import styles from './StudioPage.module.css'

interface StudioContentProps {
  product: Product
}

function StudioContent({ product }: StudioContentProps) {
  const [autoRotate, setAutoRotate] = useState(false)
  const [exploded, setExploded] = useState(false)

  const {
    finishId: finish,
    materialId: material,
    unitPrice: price,
    configurationQuery,
    setFinish,
    setMaterial,
  } = useProductConfiguration(product)

  return (
    <section className="container shell-page">
      <h1>AETHER Studio.</h1>

      <div className={styles.layout}>
        <ProductViewer
          finish={finish}
          material={material}
          autoRotate={autoRotate}
          exploded={exploded}
          onInteraction={() => setAutoRotate(false)}
        />

        <aside className={styles.panel}>
          <p className={styles.eyebrow}>{product.name}</p>

          <h2>Make it yours.</h2>

          <span className={styles.price} aria-live="polite">
            {formatPrice(price)}
          </span>

          {/* Finish selector */}

          <fieldset className={styles.fieldset}>
            <legend>Finish — {finishes[finish].name}</legend>

            <div className={styles.finishes}>
              {product.finishes.map((finishId) => (
                <button
                  key={finishId}
                  type="button"
                  className={styles.finishButton}
                  aria-label={finishes[finishId].name}
                  aria-pressed={finish === finishId}
                  title={finishes[finishId].name}
                  onClick={() => setFinish(finishId)}
                >
                  <span
                    className={styles.swatch}
                    style={{
                      backgroundColor: finishes[finishId].hex,
                    }}
                  />
                </button>
              ))}
            </div>
          </fieldset>

          {/* Material selector */}

          <fieldset className={styles.fieldset}>
            <legend>Material</legend>

            <div className={styles.materials}>
              {product.materials.map((materialId) => (
                <button
                  key={materialId}
                  type="button"
                  className={styles.materialButton}
                  aria-pressed={material === materialId}
                  onClick={() => setMaterial(materialId)}
                >
                  <span>{materials[materialId].name}</span>

                  <span>
                    {materials[materialId].priceAdjustment === 0
                      ? 'Included'
                      : `+${formatPrice(materials[materialId].priceAdjustment)}`}
                  </span>
                </button>
              ))}
            </div>
          </fieldset>

          {/* Exploded view */}

          <button
            type="button"
            className={styles.rotateButton}
            aria-pressed={exploded}
            onClick={() => setExploded((previous) => !previous)}
          >
            <Layers size={18} strokeWidth={1.5} aria-hidden="true" />

            {exploded ? 'Assemble product' : 'Exploded view'}
          </button>

          {/* Auto rotation */}

          <button
            type="button"
            className={styles.rotateButton}
            aria-pressed={autoRotate}
            onClick={() => setAutoRotate((previous) => !previous)}
          >
            {autoRotate ? (
              <Pause size={18} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <RotateCw size={18} strokeWidth={1.5} aria-hidden="true" />
            )}

            {autoRotate ? 'Pause rotation' : 'Auto rotate'}
          </button>

          {/* Return to configured product */}

          <div
            style={{
              display: 'grid',
              marginTop: '16px',
            }}
          >
            <ButtonLink to={`/product/${product.slug}?${configurationQuery}`}>
              Continue to product
              <ArrowUpRight size={18} aria-hidden="true" />
            </ButtonLink>
          </div>
        </aside>
      </div>
    </section>
  )
}

export default function StudioPage() {
  const product = getProductById('aether-one')

  if (!product) return null

  return <StudioContent product={product} />
}
