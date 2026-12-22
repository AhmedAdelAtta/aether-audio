import { useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'

import { ButtonLink } from '@/components/ui/Button/Button'

import { finishes, getProductById } from '@/data/products'

import type { FinishId } from '@/types/product'

import obsidianImage from '@/assets/images/studio/aether-one-obsidian.png'
import titaniumImage from '@/assets/images/studio/aether-one-titanium.png'
import porcelainImage from '@/assets/images/studio/aether-one-porcelain.png'
import forestImage from '@/assets/images/studio/aether-one-forest.png'

import styles from './StudioPreview.module.css'

const previewImages: Record<FinishId, string> = {
  obsidian: obsidianImage,
  titanium: titaniumImage,
  porcelain: porcelainImage,
  forest: forestImage,
}

export default function StudioPreview() {
  const product = getProductById('aether-one')

  const [selectedFinish, setSelectedFinish] = useState<FinishId>(
    product?.defaultFinish ?? 'obsidian',
  )

  const preloadedFinishes = useRef(new Set<FinishId>())

  if (!product) return null

  const activeFinish = finishes[selectedFinish]

  const configurationQuery = new URLSearchParams({
    finish: selectedFinish,
    material: product.defaultMaterial,
  }).toString()

  function preloadFinish(finishId: FinishId) {
    if (preloadedFinishes.current.has(finishId)) {
      return
    }

    const image = new Image()

    image.src = previewImages[finishId]

    preloadedFinishes.current.add(finishId)
  }

  function selectFinish(finishId: FinishId) {
    preloadFinish(finishId)
    setSelectedFinish(finishId)
  }

  return (
    <section className={styles.section}>
      <div className="container">
        <div className={styles.layout}>
          {/* Configuration content */}

          <div className={styles.content}>
            <p className={styles.eyebrow}>AETHER Studio</p>

            <h2 className={styles.heading}>
              Make it <span>unmistakably yours.</span>
            </h2>

            <p className={styles.description}>
              Explore four distinct finishes. Choose the details that define your AETHER ONE, then
              experience your creation from every angle.
            </p>

            <div className={styles.configuration}>
              <p className={styles.finishLabel} aria-live="polite">
                Finish — {activeFinish.name}
              </p>

              <div className={styles.swatches} role="group" aria-label="Preview AETHER ONE finish">
                {product.finishes.map((finishId) => {
                  const finish = finishes[finishId]

                  const isSelected = selectedFinish === finishId

                  return (
                    <button
                      key={finishId}
                      type="button"
                      className={[styles.swatch, isSelected ? styles.selectedSwatch : ''].join(' ')}
                      aria-label={`Preview ${finish.name} finish`}
                      aria-pressed={isSelected}
                      title={finish.name}
                      onPointerEnter={() => preloadFinish(finishId)}
                      onFocus={() => preloadFinish(finishId)}
                      onClick={() => selectFinish(finishId)}
                    >
                      <span
                        className={styles.swatchColor}
                        style={{
                          backgroundColor: finish.hex,
                        }}
                      />
                    </button>
                  )
                })}
              </div>
            </div>

            <div className={styles.actions}>
              <ButtonLink to={`/studio?${configurationQuery}`} variant="primary">
                Enter AETHER Studio
                <ArrowUpRight size={18} />
              </ButtonLink>
            </div>
          </div>

          {/* Live finish photograph */}

          <div className={styles.preview}>
            <img
              key={selectedFinish}
              src={previewImages[selectedFinish]}
              alt={`AETHER ONE headphones in ${activeFinish.name}, photographed against a dark studio background`}
              className={styles.previewImage}
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
