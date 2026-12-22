import { ArrowUpRight } from 'lucide-react'

import { ButtonLink } from '@/components/ui/Button/Button'
import Reveal from '@/components/ui/Reveal/Reveal'

export default function HomePage() {
  return (
    <section className="container shell-page">
      <Reveal>
        <h1>Sound, without limits.</h1>
      </Reveal>

      <Reveal delay={0.1}>
        <p>Discover the AETHER Audio collection.</p>
      </Reveal>

      <Reveal delay={0.2}>
        <ButtonLink to="/collection" variant="primary" size="large">
          Explore collection
          <ArrowUpRight size={18} aria-hidden="true" />
        </ButtonLink>
      </Reveal>
    </section>
  )
}
