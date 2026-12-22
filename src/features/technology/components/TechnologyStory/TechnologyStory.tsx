import { ArrowUpRight, AudioLines, BatteryCharging, Headphones } from 'lucide-react'

import { getProductById } from '@/data/products'

import { ButtonLink } from '@/components/ui/Button/Button'
import Reveal from '@/components/ui/Reveal/Reveal'

import detailImage from '@/assets/images/aether-one-detail.png'

import styles from './TechnologyStory.module.css'

export default function TechnologyStory() {
  const product = getProductById('aether-one')

  if (!product) return null

  const features = [
    {
      id: 'drivers',
      icon: AudioLines,
      value: product.specifications.driverSize,
      label: 'Precision audio drivers',
      description: 'Designed to deliver detailed, balanced sound across the listening spectrum.',
    },
    {
      id: 'battery',
      icon: BatteryCharging,
      value: product.specifications.batteryLife,
      label: 'Extended listening',
      description: 'Built for everyday listening, long journeys and uninterrupted focus.',
    },
    {
      id: 'anc',
      icon: Headphones,
      value: product.specifications.noiseCancellation ? 'ANC' : 'Passive',
      label: 'Noise control',
      description: 'Take control of your listening environment and make space for what matters.',
    },
  ]

  return (
    <section className={styles.section} aria-labelledby="engineering-title" id="engineering">
      <div className={styles.container}>
        <div className={styles.intro}>
          <Reveal className={styles.content}>
            <p className={styles.eyebrow}>Engineering philosophy</p>

            <h2 id="engineering-title">
              Precision you can <span>feel.</span>
            </h2>

            <p className={styles.description}>
              Every component serves a purpose. From the acoustic architecture to the materials you
              touch, AETHER ONE brings sound and industrial design together.
            </p>

            <ButtonLink to={`/product/${product.slug}`} variant="secondary">
              Discover AETHER ONE
              <ArrowUpRight size={18} />
            </ButtonLink>
          </Reveal>

          <Reveal className={styles.media}>
            <img
              src={detailImage}
              alt="Close-up of the AETHER ONE headphone earcup and headband construction"
              loading="lazy"
              decoding="async"
            />
          </Reveal>
        </div>

        <div className={styles.features}>
          {features.map((feature, index) => {
            const Icon = feature.icon

            return (
              <Reveal key={feature.id} delay={index * 0.1} className={styles.feature}>
                <Icon size={28} strokeWidth={1.4} aria-hidden="true" />

                <p className={styles.value}>{feature.value}</p>

                <h3>{feature.label}</h3>

                <p className={styles.featureDescription}>{feature.description}</p>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
