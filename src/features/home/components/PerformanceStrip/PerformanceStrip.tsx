import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'

import Reveal from '@/components/ui/Reveal/Reveal'
import type { Product } from '@/types/product'

import styles from './PerformanceStrip.module.css'

interface PerformanceStripProps {
  product: Product
}

export default function PerformanceStrip({ product }: PerformanceStripProps) {
  const specifications = [
    {
      label: 'Battery life',
      value: product.specifications.batteryLife.replace(' hours', 'h'),
    },
    {
      label: 'Audio drivers',
      value: product.specifications.driverSize.replace(' ', ''),
    },
    {
      label: 'Noise cancellation',
      value: product.specifications.noiseCancellation ? 'ANC' : 'Passive',
    },
  ]

  return (
    <section
      id="aether-performance"
      className={styles.section}
      aria-labelledby="performance-heading"
    >
      <div className="container">
        <Reveal>
          <h2 id="performance-heading" className={styles.heading}>
            Performance without compromise.
          </h2>
        </Reveal>

        <dl className={styles.specifications}>
          {specifications.map((spec, index) => (
            <Reveal key={spec.label} className={styles.specification} delay={index * 0.12}>
              <dt>{spec.label}</dt>
              <dd>{spec.value}</dd>
            </Reveal>
          ))}
        </dl>

        <Reveal delay={0.15}>
          <Link to="/technology" className={styles.link}>
            Explore the technology
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
