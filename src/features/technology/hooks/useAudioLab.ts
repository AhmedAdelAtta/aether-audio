import { useEffect, useRef, useState } from 'react'

import { createAudioLabEngine } from '../audio/audioEngine'

import type { AudioLabEngine } from '../audio/audioEngine'

import { DEFAULT_AUDIO_SETTINGS } from '../audio/audioSettings'

import type { AudioSettings, EQBand } from '../audio/audioSettings'

export default function useAudioLab() {
  const engineRef = useRef<AudioLabEngine | null>(null)

  const pendingRef = useRef(false)
  const mountedRef = useRef(false)

  const [settings, setSettings] = useState<AudioSettings>(DEFAULT_AUDIO_SETTINGS)

  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null)

  const [isPlaying, setIsPlaying] = useState(false)

  const [isBusy, setIsBusy] = useState(false)

  const [error, setError] = useState('')

  useEffect(() => {
    mountedRef.current = true

    return () => {
      mountedRef.current = false

      engineRef.current?.dispose()
      engineRef.current = null
    }
  }, [])

  useEffect(() => {
    engineRef.current?.update(settings)
  }, [settings])

  async function togglePlayback() {
    if (pendingRef.current) return

    pendingRef.current = true

    setIsBusy(true)
    setError('')

    try {
      if (!engineRef.current) {
        if (typeof AudioContext === 'undefined') {
          throw new Error('Web Audio is unavailable in this browser.')
        }

        engineRef.current = createAudioLabEngine()

        setAnalyser(engineRef.current.analyser)
      }

      const engine = engineRef.current

      engine.update(settings)

      if (isPlaying) {
        await engine.pause()

        if (mountedRef.current) {
          setIsPlaying(false)
        }
      } else {
        await engine.play()

        if (mountedRef.current) {
          setIsPlaying(true)
        }
      }
    } catch {
      engineRef.current?.dispose()
      engineRef.current = null

      if (mountedRef.current) {
        setAnalyser(null)
        setIsPlaying(false)

        setError('Unable to start audio. Please try again.')
      }
    } finally {
      pendingRef.current = false

      if (mountedRef.current) {
        setIsBusy(false)
      }
    }
  }

  function setBand(band: EQBand, value: number) {
    setSettings((previous) => ({
      ...previous,
      bypass: false,
      eq: {
        ...previous.eq,
        [band]: Math.min(12, Math.max(-12, value)),
      },
    }))
  }

  function setEqualizer(eq: AudioSettings['eq']) {
    setSettings((previous) => ({
      ...previous,
      eq: { ...eq },
      bypass: false,
    }))
  }

  function updateSettings(values: Partial<AudioSettings>) {
    setSettings((previous) => ({
      ...previous,
      ...values,
    }))
  }

  function resetSettings() {
    setSettings(DEFAULT_AUDIO_SETTINGS)
  }

  return {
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
  }
}
