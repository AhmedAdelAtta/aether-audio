import { useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'

import { ChevronLeft, ChevronRight, ImageOff, Maximize2, X } from 'lucide-react'

import type { CatalogueProductDetail } from '@aether/shared'

import { resolveAssetUrl } from '@/services/api'

import styles from './ProductGallery.module.css'

interface ProductGalleryProps {
  product: CatalogueProductDetail
  finishId: string
}

interface GalleryImage {
  id: string
  src: string
  alt: string
}

function ProductGalleryContent({
  images,
  referenceNote,
}: {
  images: GalleryImage[]
  referenceNote: string | null
}) {
  const [activeIndex, setActiveIndex] = useState(0)

  const dialogRef = useRef<HTMLDialogElement>(null)

  const currentIndex = Math.min(activeIndex, Math.max(0, images.length - 1))

  const activeImage = images[currentIndex]

  const hasMultipleImages = images.length > 1

  function showPreviousImage() {
    if (!hasMultipleImages) return

    setActiveIndex((current) => (current + images.length - 1) % images.length)
  }

  function showNextImage() {
    if (!hasMultipleImages) return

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

  if (!activeImage) {
    return (
      <div className={styles.gallery}>
        <div className={styles.mainImage}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'grid',
              placeContent: 'center',
              justifyItems: 'center',
              gap: 12,
              color: '#777',
            }}
          >
            <ImageOff size={36} strokeWidth={1.2} />
            <span>No product images available</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.gallery}>
      <div className={styles.mainImage}>
        <img
          key={activeImage.id}
          src={activeImage.src}
          alt={activeImage.alt}
          className={styles.image} loading="eager" fetchPriority="high"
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
              {currentIndex + 1} / {images.length}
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

      {hasMultipleImages && (
        <div className={styles.thumbnails} role="group" aria-label="Product gallery thumbnails">
          {images.map((image, index) => (
            <button
              type="button"
              key={image.id}
              className={[
                styles.thumbnail,
                index === currentIndex ? styles.activeThumbnail : '',
              ].join(' ')}
              aria-label={`View ${image.alt}`}
              aria-pressed={index === currentIndex}
              onClick={() => setActiveIndex(index)}
            >
              <img src={image.src} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      )}

      {referenceNote && <p className={styles.referenceNote}>{referenceNote}</p>}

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
            key={activeImage.id}
            src={activeImage.src}
            alt={activeImage.alt}
            className={styles.lightboxImage} loading="lazy"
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

              <span className={styles.counter}>
                {currentIndex + 1} / {images.length}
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

export default function ProductGallery({ product, finishId }: ProductGalleryProps) {
  const media = product.media
    .filter((item) => item.type === 'IMAGE' && item.purpose === 'PRODUCT')
    .sort((first, second) => first.sortOrder - second.sortOrder)

  const matchingImages = media.filter((item) => item.finishSlug === finishId)

  const generalImages = media.filter((item) => !item.finishSlug)

  const primaryImage =
    matchingImages.find((item) => item.isPrimary) ??
    matchingImages[0] ??
    generalImages.find((item) => item.isPrimary) ??
    generalImages[0] ??
    media.find((item) => item.isPrimary) ??
    media[0] ??
    null

  const galleryMedia = [
    ...(primaryImage ? [primaryImage] : []),
    ...matchingImages,
    ...generalImages,
  ]

  const uniqueMedia = Array.from(new Map(galleryMedia.map((item) => [item.id, item])).values())

  const images = uniqueMedia.map((item) => ({
    id: item.id,
    src: resolveAssetUrl(item.url),
    alt: item.altText ?? product.name,
  }))

  const referenceNote = uniqueMedia.some((item) => item.finishSlug && item.finishSlug !== finishId)
    ? 'Some photographs show a different finish from your selection.'
    : null

  return (
    <ProductGalleryContent
      key={`${product.id}:${finishId}`}
      images={images}
      referenceNote={referenceNote}
    />
  )
}
