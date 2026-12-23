import { useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'

import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react'

import { useSearchParams } from 'react-router'

import { getProductById } from '@/data/products'
import { productGalleries } from '@/data/productMedia'
import { getProductFinishMedia } from '@/data/productFinishMedia'

import type { FinishId, ProductId } from '@/types/product'

import styles from './ProductGallery.module.css'

interface ProductGalleryProps {
  productId: ProductId
}

interface ProductGalleryContentProps extends ProductGalleryProps {
  finishId: FinishId
}

function ProductGalleryContent({ productId, finishId }: ProductGalleryContentProps) {
  const [activeIndex, setActiveIndex] = useState(0)

  const dialogRef = useRef<HTMLDialogElement>(null)

  const originalImages = productGalleries[productId]

  const finishMedia = getProductFinishMedia(productId, finishId)

  const images = [finishMedia, ...originalImages.slice(1)]

  const activeImage = images[activeIndex]

  const hasMultipleImages = images.length > 1

  function showPreviousImage() {
    setActiveIndex((current) => (current - 1 + images.length) % images.length)
  }

  function showNextImage() {
    setActiveIndex((current) => (current + 1) % images.length)
  }

  function openLightbox() {
    dialogRef.current?.showModal()
  }

  function closeLightbox() {
    dialogRef.current?.close()
  }

  function handleLightboxKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (!hasMultipleImages) return

    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      showPreviousImage()
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault()
      showNextImage()
    }
  }

  return (
    <div className={styles.gallery}>
      {/* Main product photograph */}

      <div className={styles.mainImage}>
        <img
          key={activeImage.src}
          src={activeImage.src}
          alt={activeImage.alt}
          className={styles.image}
          decoding="async"
        />

        <button
          type="button"
          className={styles.expandButton}
          aria-label="Expand product image"
          onClick={openLightbox}
        >
          <Maximize2 size={18} strokeWidth={1.6} />
        </button>

        {hasMultipleImages && (
          <div className={styles.navigation}>
            <button
              type="button"
              className={styles.navButton}
              aria-label="Previous product image"
              onClick={showPreviousImage}
            >
              <ChevronLeft size={18} />
            </button>

            <span className={styles.counter} aria-live="polite">
              {activeIndex + 1} / {images.length}
            </span>

            <button
              type="button"
              className={styles.navButton}
              aria-label="Next product image"
              onClick={showNextImage}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>

      {/* Gallery thumbnails */}

      {hasMultipleImages && (
        <div className={styles.thumbnails} role="group" aria-label="Product gallery thumbnails">
          {images.map((image, index) => (
            <button
              type="button"
              key={image.src}
              className={[
                styles.thumbnail,
                index === activeIndex ? styles.activeThumbnail : '',
              ].join(' ')}
              aria-label={`View ${image.alt}`}
              aria-pressed={index === activeIndex}
              onClick={() => setActiveIndex(index)}
            >
              <img src={image.src} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      )}

      {/* Editorial photograph reference */}

      {finishId !== 'obsidian' && hasMultipleImages && (
        <p className={styles.referenceNote}>Detail and lifestyle photographs shown in Obsidian.</p>
      )}

      {/* Expanded image lightbox */}

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-label="Expanded product gallery"
        onKeyDown={handleLightboxKeyDown}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeLightbox()
          }
        }}
      >
        <div className={styles.lightbox}>
          <button
            type="button"
            className={styles.closeButton}
            aria-label="Close expanded gallery"
            onClick={closeLightbox}
          >
            <X size={22} strokeWidth={1.6} />
          </button>

          <img
            key={activeImage.src}
            src={activeImage.src}
            alt={activeImage.alt}
            className={styles.lightboxImage}
            loading="lazy"
            decoding="async"
          />

          {hasMultipleImages && (
            <div className={styles.lightboxNavigation}>
              <button
                type="button"
                className={styles.navButton}
                aria-label="Previous expanded image"
                onClick={showPreviousImage}
              >
                <ChevronLeft size={22} />
              </button>

              <span className={styles.counter} aria-live="polite">
                {activeIndex + 1} / {images.length}
              </span>

              <button
                type="button"
                className={styles.navButton}
                aria-label="Next expanded image"
                onClick={showNextImage}
              >
                <ChevronRight size={22} />
              </button>
            </div>
          )}
        </div>
      </dialog>
    </div>
  )
}

export default function ProductGallery({ productId }: ProductGalleryProps) {
  const [searchParams] = useSearchParams()

  const product = getProductById(productId)

  if (!product) return null

  const requestedFinish = searchParams.get('finish')

  const activeFinish =
    product.finishes.find((finish) => finish === requestedFinish) ?? product.defaultFinish

  return (
    <ProductGalleryContent
      key={`${productId}:${activeFinish}`}
      productId={productId}
      finishId={activeFinish}
    />
  )
}
