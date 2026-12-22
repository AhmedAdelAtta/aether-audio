import { lazy, Suspense, useState } from 'react'

import { ArrowUpRight, Box, X } from 'lucide-react'

import { Button, ButtonLink } from '@/components/ui/Button/Button'

import Reveal from '@/components/ui/Reveal/Reveal'

import { finishes } from '@/data/products'
import type { FinishId, Product } from '@/types/product'

import heroImage from '@/assets/images/aether-one-hero.png'

import styles from './StudioPreview.module.css'

const ProductViewer = lazy(() => import('@/features/configurator/components/ProductViewer'))

interface StudioPreviewProps {
  product: Product
}

export default function StudioPreview({ product }: StudioPreviewProps) {
  const [finish, setFinish] = useState<FinishId>(product.defaultFinish)

  const [previewOpen, setPreviewOpen] = useState(false)

  function selectFinish(nextFinish: FinishId) {
    setFinish(nextFinish)
    setPreviewOpen(true)
  }

  function togglePreview() {
    if (previewOpen) {
      setPreviewOpen(false)
      setFinish(product.defaultFinish)
    } else {
      setPreviewOpen(true)
    }
  }

  return (
    <section className={styles.section} aria-labelledby="studio-preview-heading">
      <div className={`container ${styles.layout}`}>
        <div className={styles.content}>
          <Reveal>
            <span className={styles.eyebrow}>AETHER Studio</span>

            <h2 id="studio-preview-heading" className={styles.heading}>
              Make it
              <span> unmistakably yours.</span>
            </h2>
          </Reveal>

          <Reveal delay={0.1}>
            <p className={styles.description}>
              Explore four signature finishes, choose your materials and experience AETHER ONE from
              every angle.
            </p>
          </Reveal>

          <Reveal delay={0.15}>
            <fieldset className={styles.fieldset}>
              <legend>Finish — {finishes[finish].name}</legend>

              <div className={styles.finishes}>
                {product.finishes.map((finishId) => (
                  <button
                    key={finishId}
                    type="button"
                    className={styles.finish}
                    aria-label={finishes[finishId].name}
                    aria-pressed={finishId === finish}
                    onClick={() => selectFinish(finishId)}
                  >
                    <span
                      style={{
                        backgroundColor: finishes[finishId].hex,
                      }}
                    />
                  </button>
                ))}
              </div>
            </fieldset>
          </Reveal>

          <Reveal className={styles.actions} delay={0.2}>
            <ButtonLink to={`/studio?finish=${finish}`} size="large">
              Enter AETHER Studio
              <ArrowUpRight size={18} aria-hidden="true" />
            </ButtonLink>

            <Button variant="ghost" onClick={togglePreview} aria-expanded={previewOpen}>
              {previewOpen ? (
                <X size={17} aria-hidden="true" />
              ) : (
                <Box size={17} aria-hidden="true" />
              )}

              {previewOpen ? 'Close preview' : 'Try 3D preview'}
            </Button>
          </Reveal>
        </div>

        <div className={styles.previewShell}>
          {previewOpen ? (
            <Suspense
              fallback={
                <div className={styles.loading} role="status">
                  Loading 3D preview...
                </div>
              }
            >
              <ProductViewer finish={finish} material={product.defaultMaterial} />
            </Suspense>
          ) : (
            <img
              className={styles.previewImage}
              src={heroImage}
              alt="AETHER ONE in Obsidian"
              loading="lazy"
              decoding="async"
            />
          )}
        </div>
      </div>
    </section>
  )
}
