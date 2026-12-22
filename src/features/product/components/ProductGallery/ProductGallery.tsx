import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react'

import { motion, useReducedMotion } from 'motion/react'

import type { ProductId } from '@/types/product'
import { productGalleries } from '@/data/productMedia'

import styles from './ProductGallery.module.css'

interface ProductGalleryProps {
  productId: ProductId
}

export default function ProductGallery({ productId }: ProductGalleryProps) {
  const images = productGalleries[productId]

  const [activeIndex, setActiveIndex] = useState(0)

  const dialogRef = useRef<HTMLDialogElement>(null)

  const reduceMotion = useReducedMotion()

  const activeImage = images[activeIndex] ?? images[0]

  const hasMultipleImages = images.length > 1

  function goToPrevious() {
    setActiveIndex((current) => (current - 1 + images.length) % images.length)
  }

  function goToNext() {
    setActiveIndex((current) => (current + 1) % images.length)
  }

  function openLightbox() {
    dialogRef.current?.showModal()
  }

  function closeLightbox() {
    dialogRef.current?.close()
  }

  return (
    <div className={styles.gallery}>
      <div className={styles.viewer} data-view={activeImage.id}>
        <motion.img
          key={activeImage.id}
          src={activeImage.src}
          alt={activeImage.alt}
          className={styles.mainImage}
          initial={reduceMotion ? false : { opacity: 0, scale: 1.025 }}
          animate={{
            opacity: 1,
            scale: 1,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.4,
            ease: 'easeOut',
          }}
          fetchPriority="high"
        />

        <button
          type="button"
          className={styles.expand}
          aria-label="Enlarge product image"
          onClick={openLightbox}
        >
          <Maximize2 size={20} strokeWidth={1.5} />
        </button>

        {hasMultipleImages && (
          <div className={styles.controls}>
            <button type="button" aria-label="Previous product image" onClick={goToPrevious}>
              <ChevronLeft size={20} />
            </button>

            <span aria-live="polite">
              {activeIndex + 1} / {images.length}
            </span>

            <button type="button" aria-label="Next product image" onClick={goToNext}>
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>

      {hasMultipleImages && (
        <div className={styles.thumbnails} role="group" aria-label="Product gallery images">
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              className={`${styles.thumbnail} ${activeIndex === index ? styles.active : ''}`}
              aria-label={`Show ${image.label}`}
              aria-pressed={activeIndex === index}
              onClick={() => setActiveIndex(index)}
            >
              <img src={image.src} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      )}

      <dialog ref={dialogRef} className={styles.lightbox} aria-label="Enlarged product gallery">
        <button
          type="button"
          className={styles.close}
          aria-label="Close enlarged image"
          onClick={closeLightbox}
          autoFocus
        >
          <X size={24} strokeWidth={1.5} />
        </button>

        <img src={activeImage.src} alt={activeImage.alt} className={styles.lightboxImage} />

        {hasMultipleImages && (
          <div className={styles.lightboxControls}>
            <button type="button" aria-label="Previous enlarged image" onClick={goToPrevious}>
              <ChevronLeft size={24} />
            </button>

            <span aria-live="polite">
              {activeIndex + 1} / {images.length}
            </span>

            <button type="button" aria-label="Next enlarged image" onClick={goToNext}>
              <ChevronRight size={24} />
            </button>
          </div>
        )}
      </dialog>
    </div>
  )
}
