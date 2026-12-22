import { useState } from 'react'
import { Layers, Pause, RotateCw } from 'lucide-react'

import { finishes, materials, getProductById } from '@/data/products'
import ProductViewer from '@/features/configurator/components/ProductViewer'
import { formatPrice } from '@/lib/format'
import type { FinishId, MaterialId } from '@/types/product'

import styles from './StudioPage.module.css'
import { useSearchParams } from 'react-router'

export default function StudioPage() {
  const [material, setMaterial] = useState<MaterialId>('aluminium')
  const [autoRotate, setAutoRotate] = useState(false)
  const [exploded, setExploded] = useState(false)
  const [searchParams, setSearchParams] = useSearchParams()

  const product = getProductById('aether-one')

  if (!product) return null

  const requestedFinish = searchParams.get('finish')

  const finish =
    product.finishes.find((finishId) => finishId === requestedFinish) ?? product.defaultFinish

  function setFinish(nextFinish: FinishId) {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)

        next.set('finish', nextFinish)

        return next
      },
      { replace: true },
    )
  }

  const totalPrice = product.price + materials[material].priceAdjustment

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
          <span className={styles.eyebrow}>AETHER ONE</span>

          <h2>Make it yours.</h2>

          <span className={styles.price}>{formatPrice(totalPrice)}</span>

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

          <fieldset className={styles.fieldset}>
            <legend>Material</legend>

            <div className={styles.materials}>
              {product.materials.map((materialId) => (
                <button
                  key={materialId}
                  type="button"
                  className={styles.materialButton}
                  aria-pressed={materialId === material}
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
          <button
            type="button"
            className={styles.rotateButton}
            aria-pressed={exploded}
            onClick={() => {
              setAutoRotate(false)
              setExploded((current) => !current)
            }}
          >
            <Layers size={16} aria-hidden="true" />

            {exploded ? 'Assemble product' : 'Exploded view'}
          </button>
          <button
            type="button"
            className={styles.rotateButton}
            aria-pressed={autoRotate}
            onClick={() => setAutoRotate((current) => !current)}
          >
            {autoRotate ? (
              <Pause size={16} aria-hidden="true" />
            ) : (
              <RotateCw size={16} aria-hidden="true" />
            )}

            {autoRotate ? 'Pause rotation' : 'Auto rotate'}
          </button>
        </aside>
      </div>
    </section>
  )
}
