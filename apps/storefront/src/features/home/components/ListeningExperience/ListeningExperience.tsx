import { useId, useState } from 'react'
import { motion } from 'motion/react'

import type { HomepageContent } from '@aether/shared'

import Reveal from '@/components/ui/Reveal/Reveal'
import { useReducedMotion } from '@/hooks/useReducedMotion'

import styles from './ListeningExperience.module.css'

const presets = [
  { label: 'Awareness', value: 0 },
  { label: 'Balanced', value: 50 },
  { label: 'Focus', value: 100 },
]

const waveform = Array.from(
  { length: 48 },
  (_, index) => 12 + 85 * Math.abs(Math.sin(index * 1.7) * Math.cos(index * 0.32)),
)

interface WaveformProps {
  filtered?: boolean
  intensity?: number
}

interface ListeningExperienceProps {
  content: HomepageContent
}

function Waveform({ filtered = false, intensity = 0 }: WaveformProps) {
  const reducedMotion = useReducedMotion()

  const multiplier = filtered ? 1 - (intensity / 100) * 0.8 : 1

  return (
    <div className={`${styles.waveform} ${filtered ? styles.filtered : ''}`} aria-hidden="true">
      {waveform.map((amplitude, index) => (
        <motion.span
          key={index}
          className={styles.bar}
          initial={false}
          animate={{
            height: `${Math.max(3, amplitude * multiplier)}%`,
          }}
          transition={{
            duration: reducedMotion ? 0 : 0.25,
            ease: 'easeOut',
          }}
        />
      ))}
    </div>
  )
}

export default function ListeningExperience({ content }: ListeningExperienceProps) {
  const sliderId = useId()

  const [intensity, setIntensity] = useState(75)

  return (
    <section className={styles.section} aria-labelledby="listening-heading">
      <div className={`container ${styles.layout}`}>
        <div className={styles.content}>
          <Reveal>
            <span className={styles.eyebrow}>{content.listeningEyebrow}</span>

            <h2 id="listening-heading" className={styles.heading}>
              {content.listeningHeading}

              <span>{content.listeningHighlight}</span>
            </h2>
          </Reveal>

          <Reveal delay={0.1}>
            <p className={styles.description}>{content.listeningDescription}</p>
          </Reveal>

          <Reveal delay={0.15}>
            <div className={styles.presets} role="group" aria-label="Listening presets">
              {presets.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  className={styles.preset}
                  aria-pressed={intensity === preset.value}
                  onClick={() => setIntensity(preset.value)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </Reveal>
        </div>

        <Reveal className={styles.visualizer} delay={0.1}>
          <div className={styles.signal}>
            <span className={styles.signalLabel}>
              <span className={styles.ambientDot} />
              Ambient signal
            </span>

            <Waveform />
          </div>

          <div className={styles.signal}>
            <span className={styles.signalLabel}>
              <span className={styles.filteredDot} />
              Filtered signal
            </span>

            <Waveform filtered intensity={intensity} />
          </div>

          <div className={styles.controls}>
            <div className={styles.controlHeader}>
              <label htmlFor={sliderId}>Filter intensity</label>

              <output htmlFor={sliderId}>{intensity}%</output>
            </div>

            <input
              id={sliderId}
              className={styles.slider}
              type="range"
              min={0}
              max={100}
              step={1}
              value={intensity}
              aria-valuetext={`${intensity}% simulation intensity`}
              onChange={(event) => setIntensity(Number(event.target.value))}
            />

            <div className={styles.rangeLabels}>
              <span>Awareness</span>
              <span>Focus</span>
            </div>
          </div>

          <p className={styles.notice}>Visual simulation — not measured audio performance.</p>
        </Reveal>
      </div>
    </section>
  )
}
