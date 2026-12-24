import { ArrowUpRight } from 'lucide-react'

import type { HomepageContent } from '@aether/shared'

import { ButtonLink } from '@/components/ui/Button/Button'
import Reveal from '@/components/ui/Reveal/Reveal'

import styles from './ClosingSection.module.css'

interface ClosingSectionProps {
  content: HomepageContent
}

export default function ClosingSection({ content }: ClosingSectionProps) {
  return (
    <section className={styles.section} aria-labelledby="closing-title">
      <Reveal className={styles.content}>
        <h2 id="closing-title">
          {content.closingHeading} <span>{content.closingHighlight}</span>
        </h2>

        <p>{content.closingDescription}</p>

        <ButtonLink to="/compare" size="large">
          {content.closingCta}

          <ArrowUpRight size={20} />
        </ButtonLink>
      </Reveal>
    </section>
  )
}
