import { lazy } from 'react'

import Reveal from '@/components/ui/Reveal/Reveal'
import DeferredSection from '@/components/ui/DeferredSection/DeferredSection'

import styles from './TechnologyPage.module.css'

const AudioLab = lazy(() => import('@/features/technology/components/AudioLab/AudioLab'))

const TechnologyStory = lazy(
  () => import('@/features/technology/components/TechnologyStory/TechnologyStory'),
)

const SignalExplorer = lazy(
  () => import('@/features/technology/components/SignalExplorer/SignalExplorer'),
)

export default function TechnologyPage() {
  return (
    <>
      <section className={styles.hero} aria-labelledby="technology-title">
        <div className={styles.container}>
          <Reveal>
            <p className={styles.eyebrow}>AETHER Technology</p>

            <h1 id="technology-title">
              Beyond <span>what you hear.</span>
            </h1>

            <p className={styles.description}>
              Precision acoustics, intelligent processing and thoughtful engineering. Experience the
              technology behind every listening moment.
            </p>
          </Reveal>
        </div>
      </section>

      <div className={styles.audioSection}>
        <DeferredSection minHeight={850}>
          <AudioLab />
        </DeferredSection>

        <DeferredSection minHeight={800}>
          <TechnologyStory />
        </DeferredSection>

        <DeferredSection minHeight={700}>
          <SignalExplorer />
        </DeferredSection>
      </div>
    </>
  )
}
