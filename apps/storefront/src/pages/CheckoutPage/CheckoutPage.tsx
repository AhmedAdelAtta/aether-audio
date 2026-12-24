import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  FlaskConical,
  Package,
  Truck,
  Zap,
} from 'lucide-react'

import { motion, useReducedMotion } from 'motion/react'
import { Link, useNavigate } from 'react-router'

import { ButtonLink } from '@/components/ui/Button/Button'

import useResolvedBag, { resolveBagItems } from '@/hooks/useResolvedBag'
import { formatPrice } from '@/lib/format'
import { useBagStore } from '@/stores/useBagStore'

import OrderSummary from '@/features/bag/components/OrderSummary/OrderSummary'

import { getBagItemTotal, getBagTotals } from '@/features/bag/utils/bagTotals'

import {
  checkoutSteps,
  countries,
  deliveryMethods,
  demoCheckoutInformation,
  initialCheckoutInformation,
} from '@/features/checkout/data/checkout'

import { createOrderReceipt, saveOrderReceipt } from '@/features/checkout/utils/orderReceipt'

import type {
  CheckoutInformation,
  CheckoutStep,
  DeliveryMethodId,
} from '@/features/checkout/types/checkout'

import styles from './CheckoutPage.module.css'

interface CheckoutFieldProps {
  name: keyof CheckoutInformation
  label: string
  value: string
  onChange: (name: keyof CheckoutInformation, value: string) => void
  type?: string
  required?: boolean
}

function CheckoutField({
  name,
  label,
  value,
  onChange,
  type = 'text',
  required = true,
}: CheckoutFieldProps) {
  return (
    <div className={styles.field}>
      <label htmlFor={name}>
        {label}

        {!required && <span className={styles.optional}> (optional)</span>}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        required={required}
        maxLength={254}
        onChange={(event) => onChange(name, event.target.value)}
      />
    </div>
  )
}

const requiredInformationFields: (keyof CheckoutInformation)[] = [
  'email',
  'firstName',
  'lastName',
  'address',
  'city',
  'region',
  'postalCode',
  'country',
]

export default function CheckoutPage() {
  const navigate = useNavigate()

  const {
    items,
    storedItems,
    isLoading,
    error: bagError,
    retry,
    hasUnavailableItems,
  } = useResolvedBag()

  const clearBag = useBagStore((state) => state.clearBag)

  const reducedMotion = useReducedMotion()

  const [step, setStep] = useState<CheckoutStep>('information')

  const [information, setInformation] = useState<CheckoutInformation>(initialCheckoutInformation)

  const [deliveryMethodId, setDeliveryMethodId] = useState<DeliveryMethodId>('standard')

  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const hasNavigated = useRef(false)
  const hasPlacedOrder = useRef(false)

  const currentStepIndex = checkoutSteps.findIndex((checkoutStep) => checkoutStep.id === step)

  const deliveryMethod =
    deliveryMethods.find((method) => method.id === deliveryMethodId) ?? deliveryMethods[0]

  const totals = getBagTotals(items, deliveryMethod.price)

  useEffect(() => {
    if (hasNavigated.current) {
      headingRef.current?.focus()
    }
  }, [step])

  function updateInformation(name: keyof CheckoutInformation, value: string) {
    setInformation((current) => ({
      ...current,
      [name]: value,
    }))

    setError('')
  }

  function goToStep(nextStep: CheckoutStep) {
    hasNavigated.current = true

    setError('')
    setStep(nextStep)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSubmitting || hasPlacedOrder.current) return

    setError('')

    if (step === 'information') {
      const hasMissingFields = requiredInformationFields.some((field) => !information[field].trim())

      if (hasMissingFields) {
        setError('Please complete all required fields before continuing.')
        return
      }

      goToStep('delivery')
      return
    }

    if (step === 'delivery') {
      goToStep('review')
      return
    }

    if (storedItems.length > 0 && (isLoading || bagError)) {
      return (
        <section className={styles.page}>
          <div className="container">
            <div className={styles.empty}>
              <Package size={48} strokeWidth={1.2} />

              <h1>{bagError ? 'Unable to verify your bag.' : 'Updating your order.'}</h1>

              <p>
                {bagError
                  ? 'Current prices could not be verified.'
                  : 'Checking current prices and availability.'}
              </p>

              {bagError && (
                <button type="button" className={styles.primaryButton} onClick={retry}>
                  Try again
                </button>
              )}

              <ButtonLink to="/bag">
                Return to bag
                <ArrowUpRight size={18} />
              </ButtonLink>
            </div>
          </div>
        </section>
      )
    }

    if (items.length === 0 || hasUnavailableItems || isLoading || bagError) {
      return
    }

    setIsSubmitting(true)

    try {
      const latestItems = await resolveBagItems(storedItems)

      if (useBagStore.getState().items !== storedItems) {
        setError('Your bag has changed. Please review your selections.')
        retry()
        return
      }

      if (latestItems.some((item) => !item.isPurchasable)) {
        setError('Some configurations are no longer available.')
        retry()
        return
      }

      const pricesChanged = latestItems.some((item) => {
        const previous = items.find((entry) => entry.id === item.id)

        return (
          !previous ||
          previous.variantId !== item.variantId ||
          previous.unitPrice !== item.unitPrice ||
          previous.currency !== item.currency ||
          previous.quantity !== item.quantity
        )
      })

      if (pricesChanged) {
        setError(
          'Product prices or configurations have changed. Please review your updated order before continuing.',
        )

        retry()
        return
      }

      const receipt = createOrderReceipt(latestItems, deliveryMethod)

      if (!receipt) {
        setError('Unable to complete this order. Please review your selections.')
        return
      }

      hasPlacedOrder.current = true

      const wasSaved = saveOrderReceipt(receipt)

      setInformation(initialCheckoutInformation)

      clearBag()

      navigate(`/order-confirmation/${receipt.reference}`, {
        replace: true,
        state: wasSaved ? null : { receipt },
      })
    } catch {
      setError('Unable to verify current prices and availability. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const transition = {
    duration: reducedMotion ? 0 : 0.3,
  }

  if (items.length === 0 || hasUnavailableItems) {
    return (
      <section className={styles.page}>
        <div className="container">
          <div className={styles.empty}>
            <Package size={48} strokeWidth={1.2} />

            <h1>{hasUnavailableItems ? 'Review your bag.' : 'Your bag is empty.'}</h1>

            <p>
              {hasUnavailableItems
                ? 'Remove unavailable configurations before checking out.'
                : 'Add something from the collection before continuing to checkout.'}
            </p>

            <ButtonLink to={hasUnavailableItems ? '/bag' : '/collection'}>
              {hasUnavailableItems ? 'Return to bag' : 'Explore collection'}

              <ArrowUpRight size={18} />
            </ButtonLink>
          </div>
        </div>
      </section>
    )
  }

  const fieldProps = {
    onChange: updateInformation,
  }

  return (
    <section className={styles.page}>
      <div className="container">
        <header className={styles.header}>
          <Link to="/bag" className={styles.backLink}>
            <ArrowLeft size={16} />
            Return to bag
          </Link>

          <h1>Checkout.</h1>

          <p>A few final details before completing your system.</p>
        </header>

        <nav aria-label="Checkout progress">
          <ol className={styles.progress}>
            {checkoutSteps.map((checkoutStep, index) => {
              const isComplete = index < currentStepIndex

              const isCurrent = index === currentStepIndex

              const content = (
                <>
                  <span className={styles.stepNumber}>
                    {isComplete ? <Check size={16} /> : String(index + 1).padStart(2, '0')}
                  </span>

                  <span>{checkoutStep.label}</span>
                </>
              )

              return (
                <li
                  key={checkoutStep.id}
                  className={[
                    styles.step,
                    isComplete ? styles.complete : '',
                    isCurrent ? styles.current : '',
                  ].join(' ')}
                  aria-current={isCurrent ? 'step' : undefined}
                >
                  {isComplete ? (
                    <button
                      type="button"
                      className={styles.stepContent}
                      onClick={() => goToStep(checkoutStep.id)}
                    >
                      {content}
                    </button>
                  ) : (
                    <span className={styles.stepContent}>{content}</span>
                  )}
                </li>
              )
            })}
          </ol>
        </nav>

        <div className={styles.layout}>
          <div className={styles.main}>
            <div className={styles.demoBanner}>
              <FlaskConical size={20} strokeWidth={1.6} />

              <p>
                Demo checkout. Use sample information. No real payment or delivery will take place.
              </p>
            </div>

            <motion.div
              key={step}
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={transition}
            >
              <form className={styles.form} onSubmit={handleSubmit} autoComplete="off">
                {/* STEP 1 — INFORMATION */}

                {step === 'information' && (
                  <>
                    <div className={styles.sectionHeader}>
                      <h2 ref={headingRef} tabIndex={-1}>
                        Contact information.
                      </h2>

                      <button
                        type="button"
                        className={styles.demoFill}
                        onClick={() => {
                          setInformation({
                            ...demoCheckoutInformation,
                          })

                          setError('')
                        }}
                      >
                        <FlaskConical size={15} />
                        Use demo details
                      </button>
                    </div>

                    <CheckoutField
                      {...fieldProps}
                      name="email"
                      label="Email address"
                      type="email"
                      value={information.email}
                    />

                    <h2 className={styles.addressHeading}>Delivery address.</h2>

                    <div className={styles.fieldGrid}>
                      <CheckoutField
                        {...fieldProps}
                        name="firstName"
                        label="First name"
                        value={information.firstName}
                      />

                      <CheckoutField
                        {...fieldProps}
                        name="lastName"
                        label="Last name"
                        value={information.lastName}
                      />
                    </div>

                    <CheckoutField
                      {...fieldProps}
                      name="address"
                      label="Street address"
                      value={information.address}
                    />

                    <CheckoutField
                      {...fieldProps}
                      name="apartment"
                      label="Apartment, suite, etc."
                      required={false}
                      value={information.apartment}
                    />

                    <div className={styles.fieldGrid}>
                      <CheckoutField
                        {...fieldProps}
                        name="city"
                        label="City"
                        value={information.city}
                      />

                      <CheckoutField
                        {...fieldProps}
                        name="region"
                        label="State / Region"
                        value={information.region}
                      />
                    </div>

                    <div className={styles.fieldGrid}>
                      <CheckoutField
                        {...fieldProps}
                        name="postalCode"
                        label="Postal code"
                        value={information.postalCode}
                      />

                      <div className={styles.field}>
                        <label htmlFor="country">Country</label>

                        <select
                          id="country"
                          name="country"
                          required
                          value={information.country}
                          onChange={(event) => updateInformation('country', event.target.value)}
                        >
                          <option value="">Select country</option>

                          {countries.map((country) => (
                            <option value={country} key={country}>
                              {country}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </>
                )}

                {/* STEP 2 — DELIVERY */}

                {step === 'delivery' && (
                  <>
                    <h2 ref={headingRef} tabIndex={-1}>
                      Delivery preferences.
                    </h2>

                    <p className={styles.stepDescription}>
                      Choose how you would like your AETHER system to arrive.
                    </p>

                    <fieldset className={styles.deliveryOptions}>
                      <legend>Delivery method</legend>

                      {deliveryMethods.map((method) => {
                        const isSelected = deliveryMethodId === method.id

                        const DeliveryIcon = method.id === 'express' ? Zap : Truck

                        return (
                          <label
                            key={method.id}
                            className={[
                              styles.deliveryOption,
                              isSelected ? styles.selectedDelivery : '',
                            ].join(' ')}
                          >
                            <input
                              type="radio"
                              name="deliveryMethod"
                              value={method.id}
                              checked={isSelected}
                              onChange={() => setDeliveryMethodId(method.id)}
                            />

                            <DeliveryIcon
                              size={22}
                              strokeWidth={1.5}
                              className={styles.deliveryIcon}
                            />

                            <span className={styles.deliveryContent}>
                              <strong>{method.name}</strong>

                              <span>{method.description}</span>

                              <small>{method.estimate}</small>
                            </span>

                            <span className={styles.deliveryPrice}>
                              {method.price === 0 ? 'Free' : formatPrice(method.price)}
                            </span>
                          </label>
                        )
                      })}
                    </fieldset>

                    <div className={styles.detailCard}>
                      <div className={styles.detailHeader}>
                        <h3>Delivering to</h3>

                        <button
                          type="button"
                          className={styles.editButton}
                          onClick={() => goToStep('information')}
                        >
                          Edit
                        </button>
                      </div>

                      <p>
                        {information.firstName} {information.lastName}
                      </p>

                      <p>{information.address}</p>

                      {information.apartment && <p>{information.apartment}</p>}

                      <p>
                        {information.city}, {information.region} {information.postalCode}
                      </p>

                      <p>{information.country}</p>
                    </div>
                  </>
                )}

                {/* STEP 3 — REVIEW */}

                {step === 'review' && (
                  <>
                    <h2 ref={headingRef} tabIndex={-1}>
                      Review your order.
                    </h2>

                    <p className={styles.stepDescription}>
                      Confirm your selections and delivery preferences before placing your order.
                    </p>

                    <div className={styles.detailCard}>
                      <div className={styles.detailHeader}>
                        <h3>Contact and address</h3>

                        <button
                          type="button"
                          className={styles.editButton}
                          onClick={() => goToStep('information')}
                        >
                          Edit
                        </button>
                      </div>

                      <p>{information.email}</p>

                      <p>
                        {information.firstName} {information.lastName}
                      </p>

                      <p>{information.address}</p>

                      {information.apartment && <p>{information.apartment}</p>}

                      <p>
                        {information.city}, {information.region} {information.postalCode}
                      </p>

                      <p>{information.country}</p>
                    </div>

                    <div className={styles.detailCard}>
                      <div className={styles.detailHeader}>
                        <h3>Delivery method</h3>

                        <button
                          type="button"
                          className={styles.editButton}
                          onClick={() => goToStep('delivery')}
                        >
                          Edit
                        </button>
                      </div>

                      <p>{deliveryMethod.name}</p>

                      <p>{deliveryMethod.estimate}</p>
                    </div>

                    <div className={styles.reviewItems}>
                      <div className={styles.detailHeader}>
                        <h3>Your selections</h3>

                        <Link to="/bag" className={styles.editButton}>
                          Edit bag
                        </Link>
                      </div>

                      {items.map((item) => (
                        <article key={item.id} className={styles.reviewItem}>
                          {item.imageUrl && (
                            <img src={item.imageUrl} alt={item.imageAlt} loading="lazy" decoding="async" />
                          )}

                          <div className={styles.reviewItemInfo}>
                            <h4>{item.productName}</h4>

                            <p>
                              {item.finishName}
                              {' / '}
                              {item.materialName}
                            </p>

                            <small>Quantity: {item.quantity}</small>
                          </div>

                          <strong>{formatPrice(getBagItemTotal(item), item.currency)}</strong>
                        </article>
                      ))}
                    </div>

                    <div className={styles.paymentNotice}>
                      <CheckCircle2 size={22} />

                      <div>
                        <h3>Simulated payment</h3>

                        <p>
                          No card details are required. Placing this order will only demonstrate the
                          checkout flow.
                        </p>
                      </div>
                    </div>
                  </>
                )}

                {/* VALIDATION ERROR */}

                {error && (
                  <p className={styles.error} role="alert">
                    {error}
                  </p>
                )}

                {/* FORM NAVIGATION */}

                <div className={styles.formActions}>
                  {step === 'information' ? (
                    <Link to="/bag" className={styles.backLink}>
                      <ArrowLeft size={16} />
                      Return to bag
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className={styles.backLink}
                      onClick={() => goToStep(step === 'review' ? 'delivery' : 'information')}
                    >
                      <ArrowLeft size={16} />
                      Back
                    </button>
                  )}

                  <button type="submit" className={styles.primaryButton} disabled={isSubmitting}>
                    {isSubmitting
                      ? 'Verifying order...'
                      : step === 'information'
                        ? 'Continue to delivery'
                        : step === 'delivery'
                          ? 'Review order'
                          : `Place demo order — ${formatPrice(totals.total)}`}

                    <ArrowRight size={18} />
                  </button>
                </div>
              </form>
            </motion.div>
          </div>

          {/* LIVE ORDER SUMMARY */}

          <div className={styles.summaryWrapper}>
            <OrderSummary {...totals} shippingLabel={deliveryMethod.name} />
          </div>
        </div>
      </div>
    </section>
  )
}
