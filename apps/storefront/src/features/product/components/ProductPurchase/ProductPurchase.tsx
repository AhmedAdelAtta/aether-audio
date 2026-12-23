import { useEffect, useRef, useState } from 'react'

import { createPortal } from 'react-dom'

import { ArrowUpRight, CheckCircle2, Minus, Plus, ShoppingBag } from 'lucide-react'

import { Link } from 'react-router'

import { finishes, materials } from '@/data/products'
import { formatPrice } from '@/lib/format'

import type { Product } from '@/types/product'

import { useBagStore, MAX_BAG_ITEM_QUANTITY } from '@/stores/useBagStore'

import useProductConfiguration from '@/hooks/useProductConfiguration'

import { ButtonLink } from '@/components/ui/Button/Button'

import styles from './ProductPurchase.module.css'

interface ProductPurchaseProps {
  product: Product
}

export default function ProductPurchase({ product }: ProductPurchaseProps) {
  const {
    finishId,
    materialId,
    configuration,
    configurationQuery,
    unitPrice,
    setFinish,
    setMaterial,
  } = useProductConfiguration(product)

  const [requestedQuantity, setRequestedQuantity] = useState(1)

  const [feedback, setFeedback] = useState('')

  const [feedbackSuccess, setFeedbackSuccess] = useState(false)

  const [showMobileBar, setShowMobileBar] = useState(false)

  const purchaseButtonRef = useRef<HTMLButtonElement>(null)

  const addItem = useBagStore((state) => state.addItem)

  const existingQuantity = useBagStore(
    (state) =>
      state.items.find(
        (item) =>
          item.productId === product.id &&
          item.finishId === finishId &&
          item.materialId === materialId,
      )?.quantity ?? 0,
  )

  const availableQuantity = Math.max(0, MAX_BAG_ITEM_QUANTITY - existingQuantity)

  const quantity = Math.min(requestedQuantity, Math.max(1, availableQuantity))

  const totalPrice = unitPrice * quantity

  const canAdd = availableQuantity > 0

  function handleAddToBag() {
    const added = addItem(configuration, quantity)

    if (added === 0) {
      setFeedbackSuccess(false)

      setFeedback('Unable to add more units of this configuration.')

      return
    }

    setFeedbackSuccess(true)

    setFeedback(`${added} × ${product.name} added to your bag.`)
  }

  function changeQuantity(value: number) {
    setRequestedQuantity(Math.min(Math.max(1, value), Math.max(1, availableQuantity)))

    setFeedback('')
  }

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
      {
        threshold: 0,
      },
    )

    observer.observe(button)
    observer.observe(section)

    return () => observer.disconnect()
  }, [])

  return (
    <div className={styles.purchase}>
      <p className={styles.price} aria-live="polite" aria-atomic="true">
        {formatPrice(unitPrice)}
      </p>

      <p className={styles.description}>{product.description}</p>

      <div className={styles.options}>
        <fieldset className={styles.fieldset}>
          <legend>Finish — {finishes[finishId].name}</legend>

          <div className={styles.finishes}>
            {product.finishes.map((id) => (
              <label key={id} className={styles.finishOption}>
                <input
                  type="radio"
                  name={`${product.id}-finish`}
                  value={id}
                  checked={finishId === id}
                  aria-label={finishes[id].name}
                  onChange={() => {
                    setFinish(id)
                    setFeedback('')
                  }}
                />

                <span className={styles.swatch}>
                  <span
                    style={{
                      backgroundColor: finishes[id].hex,
                    }}
                  />
                </span>

                <span className={styles.finishName}>{finishes[id].name}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {(finishId !== product.defaultFinish || materialId !== product.defaultMaterial) && (
          <p className={styles.notice}>
            Gallery photographs may show a different configuration from your selection.
          </p>
        )}

        {product.materials.length > 1 ? (
          <fieldset className={styles.fieldset}>
            <legend>Material</legend>

            <div className={styles.materials}>
              {product.materials.map((id) => {
                const material = materials[id]

                return (
                  <label key={id} className={styles.materialOption}>
                    <input
                      type="radio"
                      name={`${product.id}-material`}
                      value={id}
                      checked={materialId === id}
                      onChange={() => {
                        setMaterial(id)
                        setFeedback('')
                      }}
                    />

                    <span className={styles.materialCard}>
                      <span>{material.name}</span>

                      <span className={styles.adjustment}>
                        {material.priceAdjustment === 0
                          ? 'Included'
                          : `+${formatPrice(material.priceAdjustment)}`}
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
            <span>{materials[materialId].name}</span>
          </div>
        )}

        <div className={styles.quantityRow}>
          <span>Quantity</span>

          <div className={styles.stepper} role="group" aria-label="Product quantity">
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={quantity <= 1 || !canAdd}
              onClick={() => changeQuantity(quantity - 1)}
            >
              <Minus size={18} />
            </button>

            <output aria-live="polite">{canAdd ? quantity : 0}</output>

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

          {canAdd ? `Add to bag — ${formatPrice(totalPrice)}` : 'Maximum quantity reached'}
        </button>

        {product.configurable && (
          <div className={styles.studioLink}>
            <ButtonLink to={`/studio?${configurationQuery}`} variant="secondary">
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

              <Link to="/bag">
                View shopping bag
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </>
          )}
        </div>
      </div>

      {showMobileBar &&
        createPortal(
          <div className={styles.mobileBar}>
            <div className={styles.mobileBarInfo}>
              <strong>{canAdd ? formatPrice(totalPrice) : 'Limit reached'}</strong>

              <span>
                {canAdd ? quantity : 0} × {finishes[finishId].name}
              </span>

              <span>{materials[materialId].name}</span>
            </div>

            <button
              type="button"
              className={styles.mobileAdd}
              disabled={!canAdd}
              onClick={handleAddToBag}
            >
              <ShoppingBag size={17} aria-hidden="true" />
              Add to bag
            </button>

            {feedback && (
              <p className={styles.mobileFeedback}>
                {feedback} <Link to="/bag">View bag</Link>
              </p>
            )}
          </div>,
          document.body,
        )}
    </div>
  )
}
