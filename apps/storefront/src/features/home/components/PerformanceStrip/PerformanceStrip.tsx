import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'

import type {
  CatalogueProductDetail,
  CatalogueSpecification,
  HomepageContent,
} from '@aether/shared'

import Reveal from '@/components/ui/Reveal/Reveal'

import styles from './PerformanceStrip.module.css'

interface PerformanceStripProps {
  product: CatalogueProductDetail
  content: HomepageContent
}

function normalizeKey(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '')
}

function formatValue(specification: CatalogueSpecification): string {
  if (specification.valueType === 'BOOLEAN') {
    if (['noisecancellation', 'anc'].includes(normalizeKey(specification.key))) {
      return specification.value ? 'ANC' : 'No'
    }

    return specification.value ? 'Yes' : 'No'
  }

  const value = [String(specification.value), specification.unit].filter(Boolean).join(' ')

  return value.replace(/\s+hours?\b/i, 'h').replace(/\s+mm\b/i, 'mm')
}

export default function PerformanceStrip({ product, content }: PerformanceStripProps) {
  const preferredKeys = [['batterylife'], ['driversize'], ['noisecancellation', 'anc']]

  const preferred = preferredKeys
    .map((keys) =>
      product.specifications.find((specification) =>
        keys.includes(normalizeKey(specification.key)),
      ),
    )
    .filter((specification): specification is CatalogueSpecification => specification !== undefined)

  const specifications = [
    ...preferred,
    ...product.specifications.filter(
      (specification) => !preferred.some((item) => item.id === specification.id),
    ),
  ].slice(0, 3)

  return (
    <section
      id="aether-performance"
      className={styles.section}
      aria-labelledby="performance-heading"
    >
      <div className="container">
        <Reveal>
          <h2 id="performance-heading" className={styles.heading}>
            {content.performanceHeading}
          </h2>
        </Reveal>

        {specifications.length > 0 && (
          <dl className={styles.specifications}>
            {specifications.map((specification, index) => (
              <Reveal key={specification.id} className={styles.specification} delay={index * 0.12}>
                <dt>{specification.label}</dt>

                <dd>{formatValue(specification)}</dd>
              </Reveal>
            ))}
          </dl>
        )}

        <Reveal delay={0.15}>
          <Link to="/technology" className={styles.link}>
            {content.performanceCta}

            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
