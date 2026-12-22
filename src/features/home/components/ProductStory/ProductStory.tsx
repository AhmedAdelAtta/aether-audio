import { useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'

import Reveal from '@/components/ui/Reveal/Reveal'
import { ButtonLink } from '@/components/ui/Button/Button'

import { gsap, useGSAP } from '@/lib/animation/gsap'

import detailImage from '@/assets/images/aether-one-detail.png'
import lifestyleImage from '@/assets/images/aether-one-lifestyle.png'

import styles from './ProductStory.module.css'

const chapters = [
  {
    id: 'craftsmanship',
    label: 'Craftsmanship',
    title: 'Every detail, considered.',
    description:
      'Satin-finished metal, carefully machined surfaces and soft memory-foam cushions. Designed to feel as refined as they sound.',
    image: detailImage,
    alt: 'Detailed view of the AETHER ONE metal housing and leather cushion',
    link: '/technology#engineering',
    linkLabel: 'Discover our engineering',
  },
  {
    id: 'immersion',
    label: 'Immersion',
    title: 'Hear everything. Feel nothing else.',
    description:
      'Adaptive noise cancellation creates space for what matters. From busy journeys to quiet moments, listening becomes your own experience.',
    image: lifestyleImage,
    alt: 'A listener wearing AETHER ONE headphones in a modern interior',
    link: '/product/aether-one',
    linkLabel: 'Explore AETHER ONE',
  },
]

export default function ProductStory() {
  const sectionRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const section = sectionRef.current

      if (!section) return

      const images = section.querySelectorAll<HTMLImageElement>('[data-story-image]')

      const panels = section.querySelectorAll<HTMLElement>('[data-story-chapter]')

      const media = gsap.matchMedia()

      media.add(
        '(min-width: 901px) and (min-height: 650px) and (prefers-reduced-motion: no-preference)',
        () => {
          const firstImage = images[0]

          if (!firstImage) return

          gsap.set(images, {
            opacity: 0,
            scale: 1.04,
          })

          gsap.set(firstImage, {
            opacity: 1,
            scale: 1,
          })

          panels.forEach((panel, index) => {
            if (index === 0) return

            const image = images[index]

            if (!image) return

            gsap.to(image, {
              opacity: 1,
              scale: 1,
              ease: 'none',

              scrollTrigger: {
                trigger: panel,
                start: 'top 75%',
                end: 'top 35%',
                scrub: 0.6,
              },
            })
          })
        },
      )

      return () => {
        media.revert()
      }
    },
    { scope: sectionRef },
  )

  return (
    <section ref={sectionRef} className={styles.section} aria-label="The AETHER ONE story">
      <div className={`container ${styles.layout}`}>
        {/* Sticky desktop photograph */}

        <div className={styles.visual} aria-hidden="true">
          {chapters.map((chapter) => (
            <img
              key={chapter.id}
              data-story-image
              className={styles.storyImage}
              src={chapter.image}
              alt=""
              loading="lazy"
              decoding="async"
            />
          ))}
        </div>

        {/* Scrolling editorial chapters */}

        <div className={styles.chapters}>
          {chapters.map((chapter) => (
            <article key={chapter.id} data-story-chapter className={styles.chapter}>
              {/* Mobile and reduced-motion image */}

              <div className={styles.mobileImage}>
                <img src={chapter.image} alt={chapter.alt} loading="lazy" decoding="async" />
              </div>

              <div className={styles.chapterContent}>
                <Reveal>
                  <span className={styles.label}>{chapter.label}</span>

                  <h2 className={styles.title}>{chapter.title}</h2>
                </Reveal>

                <Reveal delay={0.1}>
                  <p className={styles.description}>{chapter.description}</p>
                </Reveal>

                <Reveal delay={0.2}>
                  <ButtonLink to={chapter.link} variant="secondary">
                    {chapter.linkLabel}

                    <ArrowUpRight size={16} aria-hidden="true" />
                  </ButtonLink>
                </Reveal>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
