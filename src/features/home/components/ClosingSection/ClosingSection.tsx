import { ArrowUpRight } from 'lucide-react'

import { ButtonLink } from '@/components/ui/Button/Button'
import Reveal from '@/components/ui/Reveal/Reveal'

import styles from './ClosingSection.module.css'

export default function ClosingSection() {
  return (
    <section className={styles.section} aria-labelledby="closing-title">
      <Reveal className={styles.content}>
        <h2 id="closing-title">
          Find your <span>AETHER.</span>
        </h2>

        <p>Compare the collection and discover the sound that suits you.</p>

        <ButtonLink to="/compare" size="large">
          Compare models
          <ArrowUpRight size={20} />
        </ButtonLink>
      </Reveal>
    </section>
  )
}
