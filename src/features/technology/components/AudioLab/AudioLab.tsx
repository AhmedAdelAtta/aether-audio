import { AudioLines, Pause, Play, RotateCcw, Volume2 } from 'lucide-react'

import useAudioLab from '../../hooks/useAudioLab'

import { audioPresets, eqBands } from '../../audio/audioSettings'

import SpectrumVisualizer from '../SpectrumVisualizer/SpectrumVisualizer'

import styles from './AudioLab.module.css'

export default function AudioLab() {
  const {
    settings,
    analyser,
    isPlaying,
    isBusy,
    error,
    togglePlayback,
    setBand,
    setEqualizer,
    updateSettings,
    resetSettings,
  } = useAudioLab()

  return (
    <section className={styles.lab} aria-labelledby="audio-lab-title">
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Listening experience</p>

          <h2 id="audio-lab-title">Shape your sound.</h2>

          <p className={styles.description}>
            Experiment with real-time audio processing, adjust individual frequencies and discover
            how different sound profiles feel.
          </p>
        </div>

        <button type="button" className={styles.reset} onClick={resetSettings}>
          <RotateCcw size={17} aria-hidden="true" />
          Reset settings
        </button>
      </div>

      <div className={styles.workspace}>
        {/* Audio player */}

        <div className={styles.player}>
          <div className={styles.playerHeader}>
            <div className={styles.track}>
              <div className={styles.trackIcon}>
                <AudioLines size={24} strokeWidth={1.5} aria-hidden="true" />
              </div>

              <div>
                <h3>AETHER — Frequency</h3>
                <p>Original synthesized audio</p>
              </div>
            </div>

            <button
              type="button"
              className={styles.play}
              disabled={isBusy}
              aria-label={isPlaying ? 'Pause audio sample' : 'Play audio sample'}
              onClick={() => {
                void togglePlayback()
              }}
            >
              {isPlaying ? (
                <Pause size={22} fill="currentColor" />
              ) : (
                <Play size={22} fill="currentColor" />
              )}
            </button>
          </div>

          <div className={styles.spectrum}>
            <div className={styles.spectrumHeader}>
              <span>Output spectrum</span>

              <span role="status">{isPlaying ? 'Playing' : 'Paused'}</span>
            </div>

            <SpectrumVisualizer analyser={analyser} isPlaying={isPlaying} />

            <div className={styles.frequencies}>
              <span>45 Hz</span>
              <span>1 kHz</span>
              <span>12 kHz</span>
            </div>
          </div>

          <label className={styles.volume}>
            <Volume2 size={20} aria-hidden="true" />

            <span className={styles.visuallyHidden}>Master volume</span>

            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(settings.volume * 100)}
              onChange={(event) =>
                updateSettings({
                  volume: Number(event.target.value) / 100,
                })
              }
            />

            <output>{Math.round(settings.volume * 100)}%</output>
          </label>

          {error && (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          )}

          <p className={styles.playerNote}>
            Start with a low listening volume. Audio plays only when you press Play.
          </p>
        </div>

        {/* Audio controls */}

        <div className={styles.controls}>
          <div className={styles.controlHeading}>
            <h3>Equalizer</h3>

            <button
              type="button"
              className={styles.bypass}
              aria-pressed={settings.bypass}
              onClick={() =>
                updateSettings({
                  bypass: !settings.bypass,
                })
              }
            >
              {settings.bypass ? 'EQ bypassed' : 'Bypass EQ'}
            </button>
          </div>

          <div className={styles.presets}>
            {audioPresets.map((preset) => {
              const isActive =
                !settings.bypass && eqBands.every(({ id }) => settings.eq[id] === preset.eq[id])

              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isActive}
                  className={styles.preset}
                  onClick={() => setEqualizer(preset.eq)}
                >
                  {preset.name}
                </button>
              )
            })}
          </div>

          <div className={styles.equalizer}>
            {eqBands.map(({ id, label, frequency }) => (
              <label key={id} className={styles.slider}>
                <div className={styles.sliderHeading}>
                  <div>
                    <span>{label}</span>

                    <small>{frequency}</small>
                  </div>

                  <output>
                    {settings.eq[id] > 0 ? '+' : ''}
                    {settings.eq[id]} dB
                  </output>
                </div>

                <input
                  type="range"
                  aria-label={`${label} equalizer`}
                  min={-12}
                  max={12}
                  step={1}
                  value={settings.eq[id]}
                  onChange={(event) => setBand(id, Number(event.target.value))}
                />

                <div className={styles.rangeLabels}>
                  <span>-12 dB</span>
                  <span>0</span>
                  <span>+12 dB</span>
                </div>
              </label>
            ))}
          </div>

          <div className={styles.noise}>
            <h3>Ambient sound</h3>

            <p>Adjust the simulated background noise independently from the audio sample.</p>

            <label className={styles.slider}>
              <div className={styles.sliderHeading}>
                <span>Background ambience</span>

                <output>{Math.round(settings.ambience * 100)}%</output>
              </div>

              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(settings.ambience * 100)}
                onChange={(event) =>
                  updateSettings({
                    ambience: Number(event.target.value) / 100,
                  })
                }
              />
            </label>

            <label className={styles.slider}>
              <div className={styles.sliderHeading}>
                <span>Noise attenuation</span>

                <output>{Math.round(settings.attenuation * 100)}%</output>
              </div>

              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(settings.attenuation * 100)}
                onChange={(event) =>
                  updateSettings({
                    attenuation: Number(event.target.value) / 100,
                  })
                }
              />
            </label>

            <p className={styles.disclaimer}>
              Audio-processing demonstration. Not a measurement or reproduction of actual headphone
              noise cancellation.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
