import { useRef, type PointerEvent } from 'react'

import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react'

import { ArrowDown, ArrowUpRight } from 'lucide-react'

import { ButtonLink } from '@/components/ui/Button/Button'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { formatPrice } from '@/lib/format'
import type { Product } from '@/types/product'

import heroImage from '@/assets/images/aether-one-hero.png'

import styles from './Hero.module.css'

interface HeroProps {
  product: Product
}

const headline = ['Sound,', 'without', 'limits.']

const ease = [0.16, 1, 0.3, 1] as const

export default function Hero({ product }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null)

  const reducedMotion = useReducedMotion()

  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)

  const smoothX = useSpring(pointerX, {
    stiffness: 100,
    damping: 25,
    mass: 0.8,
  })

  const smoothY = useSpring(pointerY, {
    stiffness: 100,
    damping: 25,
    mass: 0.8,
  })

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })

  const scrollOffset = useTransform(scrollYProgress, [0, 1], [0, 24])

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (reducedMotion || event.pointerType !== 'mouse') {
      return
    }

    const bounds = event.currentTarget.getBoundingClientRect()

    const x = (event.clientX - bounds.left) / bounds.width - 0.5

    const y = (event.clientY - bounds.top) / bounds.height - 0.5

    pointerX.set(x * -18)
    pointerY.set(y * -12)
  }

  function resetPointer() {
    pointerX.set(0)
    pointerY.set(0)
  }

  return (
    <section
      ref={sectionRef}
      className={styles.hero}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      aria-labelledby="hero-heading"
    >
      {/* Product artwork */}

      <div className={styles.media}>
        <motion.div
          className={styles.scrollLayer}
          style={reducedMotion ? undefined : { y: scrollOffset }}
        >
          <motion.div
            className={styles.pointerLayer}
            style={
              reducedMotion
                ? undefined
                : {
                    x: smoothX,
                    y: smoothY,
                  }
            }
          >
            <motion.img
              src={heroImage}
              alt="AETHER ONE graphite headphones with satin metallic earcups"
              width={1672}
              height={941}
              className={styles.image}
              fetchPriority="high"
              decoding="async"
              initial={reducedMotion ? false : { scale: 1.08 }}
              animate={{ scale: 1 }}
              transition={{
                duration: reducedMotion ? 0 : 1.8,
                ease,
              }}
            />
          </motion.div>
        </motion.div>

        <div className={styles.overlay} aria-hidden="true" />
      </div>

      {/* Editorial content */}

      <div className={`container ${styles.inner}`}>
        <div className={styles.content}>
          <motion.p
            className={styles.eyebrow}
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reducedMotion ? 0 : 0.6,
              ease,
            }}
          >
            {product.name}
          </motion.p>

          <h1 id="hero-heading" className={styles.headline} aria-label="Sound, without limits.">
            {headline.map((line, index) => (
              <span key={line} className={styles.lineMask}>
                <motion.span
                  aria-hidden="true"
                  className={index === headline.length - 1 ? styles.accent : undefined}
                  initial={reducedMotion ? false : { y: '110%' }}
                  animate={{ y: '0%' }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.9,
                    delay: reducedMotion ? 0 : 0.15 + index * 0.12,
                    ease,
                  }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            className={styles.description}
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reducedMotion ? 0 : 0.7,
              delay: reducedMotion ? 0 : 0.6,
              ease,
            }}
          >
            Immersive sound. Adaptive noise cancellation. Uncompromising design.
          </motion.p>

          <motion.div
            className={styles.actions}
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reducedMotion ? 0 : 0.7,
              delay: reducedMotion ? 0 : 0.75,
              ease,
            }}
          >
            <ButtonLink to={`/product/${product.slug}`} size="large">
              Discover AETHER ONE
              <ArrowUpRight size={18} aria-hidden="true" />
            </ButtonLink>

            <ButtonLink to="/studio" variant="secondary" size="large">
              Customize
            </ButtonLink>
          </motion.div>
        </div>

        {/* Bottom information row */}

        <motion.div
          className={styles.bottom}
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            duration: reducedMotion ? 0 : 0.7,
            delay: reducedMotion ? 0 : 0.9,
          }}
        >
          <a href="#aether-performance" className={styles.scrollLink}>
            <span className={styles.scrollIcon}>
              <ArrowDown size={16} aria-hidden="true" />
            </span>

            <span>Explore the technology</span>
          </a>

          <span className={styles.price}>From {formatPrice(product.price)}</span>
        </motion.div>
      </div>
    </section>
  )
}
