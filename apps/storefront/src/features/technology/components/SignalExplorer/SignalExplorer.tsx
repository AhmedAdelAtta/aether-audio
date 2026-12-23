import { useState } from 'react'

import { AudioLines, SlidersHorizontal, Waves, Volume2, ArrowUpRight } from 'lucide-react'

import { motion, AnimatePresence, useReducedMotion } from 'motion/react'

import { ButtonLink } from '@/components/ui/Button/Button'
import Reveal from '@/components/ui/Reveal/Reveal'

import styles from './SignalExplorer.module.css'

const stages = [
  {
    id: 'source',
    label: 'Audio source',
    icon: AudioLines,
    title: 'It begins with a signal.',
    description:
      'The listening laboratory starts with an original synthesized audio sample. This provides a consistent signal for exploring the effect of audio processing.',
    detail: 'Try the Flat equalizer preset to hear the sample without frequency adjustments.',
  },
  {
    id: 'equalizer',
    label: 'Equalization',
    icon: SlidersHorizontal,
    title: 'Shape the sound.',
    description:
      'Equalization changes the balance between frequency ranges. Bass affects low frequencies, midrange shapes the centre of the sound, and treble adjusts higher frequencies.',
    detail: 'Compare the available presets or create your own balance with the equalizer sliders.',
  },
  {
    id: 'ambience',
    label: 'Noise control',
    icon: Waves,
    title: 'Make room for clarity.',
    description:
      'The demonstration introduces a separate synthesized background noise signal. Noise attenuation reduces that signal while preserving the main audio sample.',
    detail:
      'This illustrates noise reduction conceptually. It does not reproduce hardware-based active noise cancellation.',
  },
  {
    id: 'output',
    label: 'Audio output',
    icon: Volume2,
    title: 'Sound, delivered.',
    description:
      'The processed audio is delivered through your selected audio output device. Master volume controls its overall playback level.',
    detail: 'Start with a low listening volume and adjust it to a comfortable level.',
  },
] as const

type StageId = (typeof stages)[number]['id']

export default function SignalExplorer() {
  const [activeStage, setActiveStage] = useState<StageId>('source')

  const reduceMotion = useReducedMotion()

  const currentStage = stages.find((stage) => stage.id === activeStage) ?? stages[0]

  const ActiveIcon = currentStage.icon

  return (
    <section className={styles.section} aria-labelledby="signal-title">
      <div className={styles.container}>
        <Reveal className={styles.header}>
          <p className={styles.eyebrow}>Audio processing</p>

          <h2 id="signal-title">
            Understand your <span>sound.</span>
          </h2>

          <p>Explore how the components of our listening demonstration work together.</p>
        </Reveal>

        <div className={styles.explorer}>
          <div className={styles.stages} role="group" aria-label="Audio processing stages">
            {stages.map((stage) => {
              const Icon = stage.icon

              return (
                <button
                  key={stage.id}
                  type="button"
                  className={styles.stage}
                  aria-pressed={activeStage === stage.id}
                  onClick={() => setActiveStage(stage.id)}
                >
                  <Icon size={24} strokeWidth={1.5} aria-hidden="true" />

                  <span>{stage.label}</span>
                </button>
              )
            })}
          </div>

          <div className={styles.panel} aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentStage.id}
                className={styles.panelContent}
                initial={
                  reduceMotion
                    ? false
                    : {
                        opacity: 0,
                        y: 12,
                      }
                }
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                exit={{
                  opacity: 0,
                  y: reduceMotion ? 0 : -8,
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.25,
                }}
              >
                <div className={styles.iconBox}>
                  <ActiveIcon size={80} strokeWidth={1} aria-hidden="true" />
                </div>

                <div className={styles.panelText}>
                  <h3>{currentStage.title}</h3>

                  <p>{currentStage.description}</p>

                  <p className={styles.detail}>{currentStage.detail}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <Reveal className={styles.closing}>
          <h2>Make the experience yours.</h2>

          <ButtonLink to="/studio">
            Explore AETHER Studio
            <ArrowUpRight size={18} />
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  )
}
