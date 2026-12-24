import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { ArrowUpRight, CheckCircle2, Minus, Plus, ShoppingBag } from 'lucide-react'

import { Link } from 'react-router'

import type { CatalogueProductDetail } from '@aether/shared'

import { formatPrice } from '@/lib/format'

import { useBagStore, MAX_BAG_ITEM_QUANTITY } from '@/stores/useBagStore'

import type useCatalogueConfiguration from '@/hooks/useCatalogueConfiguration'

import { catalogueApi } from '@/services/catalogue'
import { ButtonLink } from '@/components/ui/Button/Button'

import styles from './ProductPurchase.module.css'

interface ProductPurchaseProps {
  product: CatalogueProductDetail
  configuration: ReturnType<typeof useCatalogueConfiguration>
}

export default function ProductPurchase({ product, configuration }: ProductPurchaseProps) {
  const {
    selectedVariant,
    finishId,
    materialId,
    availableFinishes,
    availableMaterials,
    configurationQuery,
    getMaterialVariant,
    setFinish,
    setMaterial,
  } = configuration

  const [requestedQuantity, setRequestedQuantity] = useState(1)
  const [feedback, setFeedback] = useState('')
  const [feedbackSuccess, setFeedbackSuccess] = useState(false)
  const [showMobileBar, setShowMobileBar] = useState(false)
  const [isAdding, setIsAdding] = useState(false)

  const purchaseButtonRef = useRef<HTMLButtonElement>(null)
  const addingRef = useRef(false)

  const addItem = useBagStore((state) => state.addItem)

  const existingQuantity = useBagStore(
    (state) =>
      state.items.find(
        (item) =>
          item.productId === product.slug &&
          item.finishId === finishId &&
          item.materialId === materialId,
      )?.quantity ?? 0,
  )

  const availableQuantity = Math.max(0, MAX_BAG_ITEM_QUANTITY - existingQuantity)

  const quantity = Math.min(requestedQuantity, Math.max(1, availableQuantity))

  const unitPrice = selectedVariant?.price ?? 0
  const currency = selectedVariant?.currency ?? product.currency

  const totalPrice = unitPrice * quantity

  const canAdd =
    Boolean(selectedVariant?.isPurchasable) &&
    currency === 'USD' &&
    availableQuantity > 0 &&
    !isAdding

  function money(value: number) {
    return formatPrice(value, currency)
  }

  function getButtonLabel() {
    if (isAdding) return 'Checking availability...'

    if (!selectedVariant?.isPurchasable) {
      return 'Currently unavailable'
    }

    if (currency !== 'USD') {
      return 'Currency not supported'
    }

    if (availableQuantity <= 0) {
      return 'Maximum quantity reached'
    }

    return `Add to bag — ${money(totalPrice)}`
  }

  async function handleAddToBag() {
    if (!canAdd || !selectedVariant || addingRef.current) return

    addingRef.current = true

    setIsAdding(true)
    setFeedback('')
    setFeedbackSuccess(false)

    try {
      const result = await catalogueApi.configure(product.slug, {
        finishSlug: finishId,
        materialSlug: materialId,
        quantity: existingQuantity + quantity,
      })

      if (!result.canPurchase) {
        setFeedback('The requested quantity is currently unavailable.')
        return
      }

      if (
        result.unitPrice !== unitPrice ||
        result.currency !== currency ||
        result.variant.id !== selectedVariant.id
      ) {
        setFeedback('This configuration has changed. Refresh the page to see the latest price.')
        return
      }

      const added = addItem(
        {
          productId: product.slug,
          finishId,
          materialId,
        },
        quantity,
      )

      if (added === 0) {
        setFeedback('Unable to add more units of this configuration.')
        return
      }

      setFeedbackSuccess(true)
      setFeedback(`${added} × ${product.name} added to your bag.`)
    } catch {
      setFeedback('Unable to verify availability. Please try again.')
    } finally {
      addingRef.current = false
      setIsAdding(false)
    }
  }

  function changeQuantity(value: number) {
    setRequestedQuantity(Math.min(Math.max(1, value), Math.max(1, availableQuantity)))

    setFeedback('')
  }

  const hasVariant = Boolean(selectedVariant)

  useEffect(() => {
    const button = purchaseButtonRef.current
    const section = button?.closest('section')

    if (!button || !section || typeof IntersectionObserver === 'undefined') {
      return
    }

    let buttonVisible = false
    let sectionVisible = false

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === button) {
            buttonVisible = entry.isIntersecting
          }

          if (entry.target === section) {
            sectionVisible = entry.isIntersecting
          }
        })

        setShowMobileBar(sectionVisible && !buttonVisible)
      },
      { threshold: 0 },
    )

    observer.observe(button)
    observer.observe(section)

    return () => observer.disconnect()
  }, [hasVariant])

  if (!selectedVariant) {
    return (
      <div className={styles.purchase}>
        <p className={styles.description}>{product.description}</p>

        <p role="status">This product currently has no available configurations.</p>
      </div>
    )
  }

  return (
    <div className={styles.purchase}>
      <p className={styles.price} aria-live="polite" aria-atomic="true">
        {money(unitPrice)}
      </p>

      <p className={styles.description}>{product.description ?? product.shortDescription}</p>

      <div className={styles.options}>
        <fieldset className={styles.fieldset} disabled={isAdding}>
          <legend>Finish — {selectedVariant.finish.name}</legend>

          <div className={styles.finishes}>
            {availableFinishes.map((finish) => (
              <label key={finish.id} className={styles.finishOption}>
                <input
                  type="radio"
                  name={`${product.id}-finish`}
                  value={finish.slug}
                  checked={finishId === finish.slug}
                  aria-label={finish.name}
                  onChange={() => {
                    setFinish(finish.slug)
                    setFeedback('')
                  }}
                />

                <span className={styles.swatch}>
                  <span
                    style={{
                      backgroundColor: finish.hexColor,
                    }}
                  />
                </span>

                <span className={styles.finishName}>{finish.name}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {availableMaterials.length > 1 ? (
          <fieldset className={styles.fieldset} disabled={isAdding}>
            <legend>Material</legend>

            <div className={styles.materials}>
              {availableMaterials.map((material) => {
                const variant = getMaterialVariant(material.slug)

                if (!variant) return null

                return (
                  <label key={material.id} className={styles.materialOption}>
                    <input
                      type="radio"
                      name={`${product.id}-material`}
                      value={material.slug}
                      checked={materialId === material.slug}
                      onChange={() => {
                        setMaterial(material.slug)
                        setFeedback('')
                      }}
                    />

                    <span className={styles.materialCard}>
                      <span>{material.name}</span>

                      <span className={styles.adjustment}>
                        {formatPrice(variant.price, variant.currency)}
                      </span>
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>
        ) : (
          <div className={styles.fixedMaterial}>
            <span>Material</span>
            <span>{selectedVariant.material.name}</span>
          </div>
        )}

        {!selectedVariant.isPurchasable && (
          <p className={styles.notice} role="status">
            This configuration is currently out of stock.
          </p>
        )}

        <div className={styles.quantityRow}>
          <span>Quantity</span>

          <div className={styles.stepper} role="group" aria-label="Product quantity">
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={quantity <= 1 || isAdding}
              onClick={() => changeQuantity(quantity - 1)}
            >
              <Minus size={18} />
            </button>

            <output aria-live="polite">{availableQuantity > 0 ? quantity : 0}</output>

            <button
              type="button"
              aria-label="Increase quantity"
              disabled={quantity >= availableQuantity || !canAdd}
              onClick={() => changeQuantity(quantity + 1)}
            >
              <Plus size={18} />
            </button>
          </div>
        </div>

        <button
          ref={purchaseButtonRef}
          type="button"
          className={styles.addButton}
          disabled={!canAdd}
          onClick={handleAddToBag}
        >
          <ShoppingBag size={19} strokeWidth={1.5} aria-hidden="true" />

          {getButtonLabel()}
        </button>

        {product.isConfigurable && (
          <div className={styles.studioLink}>
            <ButtonLink
              to={`/studio?product=${encodeURIComponent(product.slug)}&${configurationQuery}`}
              variant="secondary"
            >
              Customize in 3D
              <ArrowUpRight size={18} />
            </ButtonLink>
          </div>
        )}

        <div className={styles.feedback} role="status" aria-atomic="true">
          {feedback && (
            <>
              <div className={styles.feedbackMessage}>
                {feedbackSuccess && <CheckCircle2 size={18} aria-hidden="true" />}

                <span>{feedback}</span>
              </div>

              {feedbackSuccess && (
                <Link to="/bag">
                  View shopping bag
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              )}
            </>
          )}
        </div>
      </div>

      {showMobileBar &&
        createPortal(
          <div className={styles.mobileBar}>
            <div className={styles.mobileBarInfo}>
              <strong>{money(totalPrice)}</strong>

              <span>
                {quantity} × {selectedVariant.finish.name}
              </span>

              <span>{selectedVariant.material.name}</span>
            </div>

            <button
              type="button"
              className={styles.mobileAdd}
              disabled={!canAdd}
              onClick={handleAddToBag}
            >
              <ShoppingBag size={17} aria-hidden="true" />

              {isAdding ? 'Checking...' : 'Add to bag'}
            </button>

            {feedback && (
              <p className={styles.mobileFeedback}>
                {feedback} {feedbackSuccess && <Link to="/bag">View bag</Link>}
              </p>
            )}
          </div>,
          document.body,
        )}
    </div>
  )
}
