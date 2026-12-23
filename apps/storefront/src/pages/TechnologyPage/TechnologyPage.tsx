import AudioLab from '@/features/technology/components/AudioLab/AudioLab'
import Reveal from '@/components/ui/Reveal/Reveal'
import TechnologyStory from '@/features/technology/components/TechnologyStory/TechnologyStory'
import SignalExplorer from '@/features/technology/components/SignalExplorer/SignalExplorer'

import styles from './TechnologyPage.module.css'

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
        <AudioLab />
        <TechnologyStory />
        <SignalExplorer />
      </div>
    </>
  )
}
