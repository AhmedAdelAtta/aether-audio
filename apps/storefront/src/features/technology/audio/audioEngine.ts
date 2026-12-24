import type { AudioSettings } from './audioSettings'

export interface AudioLabEngine {
  analyser: AnalyserNode
  update: (settings: AudioSettings) => void
  play: () => Promise<void>
  pause: () => Promise<void>
  dispose: () => void
}

function midiToFrequency(note: number): number {
  return 440 * Math.pow(2, (note - 69) / 12)
}

function createDemoBuffer(context: AudioContext): AudioBuffer {
  const duration = 8
  const sampleRate = context.sampleRate
  const length = sampleRate * duration

  const buffer = context.createBuffer(1, length, sampleRate)

  const data = buffer.getChannelData(0)

  const chords = [
    [48, 55, 60, 64],
    [45, 52, 57, 60],
    [41, 48, 53, 57],
    [43, 50, 55, 59],
  ].map((chord) => chord.map(midiToFrequency))

  for (let index = 0; index < length; index++) {
    const time = index / sampleRate

    const chordIndex = Math.floor(time / 2) % chords.length
    const chordTime = time % 2

    const chord = chords[chordIndex]

    const envelope = Math.pow(Math.sin((Math.PI * chordTime) / 2), 2)

    let pad = 0

    chord.forEach((frequency) => {
      pad +=
        Math.sin(2 * Math.PI * frequency * chordTime) * 0.035 +
        Math.sin(4 * Math.PI * frequency * chordTime) * 0.008
    })

    const bass = Math.sin(2 * Math.PI * chord[0] * 0.5 * chordTime) * 0.12

    const beat = Math.floor(time / 0.5)
    const beatTime = time % 0.5
    const leadFrequency = chord[beat % chord.length] * 2

    const pluckEnvelope =
      Math.min(1, beatTime * 80) * Math.exp(-beatTime * 10) * Math.min(1, (0.5 - beatTime) * 50)

    const lead =
      (Math.sin(2 * Math.PI * leadFrequency * beatTime) +
        0.2 * Math.sin(4 * Math.PI * leadFrequency * beatTime)) *
      pluckEnvelope *
      0.06

    const edgeFade = Math.min(1, time / 0.02, (duration - time) / 0.02)

    data[index] = ((pad + bass) * envelope + lead) * edgeFade
  }

  return buffer
}

function createAmbienceBuffer(context: AudioContext): AudioBuffer {
  const duration = 8
  const sampleRate = context.sampleRate
  const length = sampleRate * duration

  const buffer = context.createBuffer(1, length, sampleRate)

  const data = buffer.getChannelData(0)

  let filteredNoise = 0
  let seed = 123456789

  for (let index = 0; index < length; index++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0

    const whiteNoise = (seed / 4294967296) * 2 - 1

    filteredNoise = filteredNoise * 0.96 + whiteNoise * 0.04

    const time = index / sampleRate

    const variation = 0.75 + Math.sin(2 * Math.PI * 0.4 * time) * 0.25

    const edgeFade = Math.min(1, time / 0.03, (duration - time) / 0.03)

    data[index] = (whiteNoise * 0.12 + filteredNoise * 0.6) * variation * edgeFade
  }

  return buffer
}

export function createAudioLabEngine(): AudioLabEngine {
  const context = new AudioContext()

  const sample = context.createBufferSource()
  sample.buffer = createDemoBuffer(context)
  sample.loop = true

  const ambience = context.createBufferSource()
  ambience.buffer = createAmbienceBuffer(context)
  ambience.loop = true

  const bassFilter = context.createBiquadFilter()
  bassFilter.type = 'lowshelf'
  bassFilter.frequency.value = 160

  const midFilter = context.createBiquadFilter()
  midFilter.type = 'peaking'
  midFilter.frequency.value = 1000
  midFilter.Q.value = 1

  const trebleFilter = context.createBiquadFilter()
  trebleFilter.type = 'highshelf'
  trebleFilter.frequency.value = 4000

  const ambienceFilter = context.createBiquadFilter()

  ambienceFilter.type = 'lowpass'
  ambienceFilter.frequency.value = 1800

  const sampleGain = context.createGain()
  sampleGain.gain.value = 0.75

  const ambienceGain = context.createGain()
  ambienceGain.gain.value = 0

  const compressor = context.createDynamicsCompressor()

  compressor.threshold.value = -18
  compressor.knee.value = 12
  compressor.ratio.value = 4
  compressor.attack.value = 0.01
  compressor.release.value = 0.2

  const masterGain = context.createGain()
  masterGain.gain.value = 0

  const analyser = context.createAnalyser()
  analyser.fftSize = 2048
  analyser.smoothingTimeConstant = 0.85

  sample
    .connect(bassFilter)
    .connect(midFilter)
    .connect(trebleFilter)
    .connect(sampleGain)
    .connect(compressor)

  ambience.connect(ambienceFilter).connect(ambienceGain).connect(compressor)

  compressor.connect(masterGain).connect(analyser).connect(context.destination)

  sample.start()
  ambience.start()

  function update(settings: AudioSettings) {
    const time = context.currentTime

    bassFilter.gain.setTargetAtTime(settings.bypass ? 0 : settings.eq.bass, time, 0.03)

    midFilter.gain.setTargetAtTime(settings.bypass ? 0 : settings.eq.mid, time, 0.03)

    trebleFilter.gain.setTargetAtTime(settings.bypass ? 0 : settings.eq.treble, time, 0.03)

    const noiseLevel = settings.ambience * (1 - settings.attenuation)

    ambienceGain.gain.setTargetAtTime(noiseLevel * 0.5, time, 0.05)

    masterGain.gain.setTargetAtTime(Math.min(1, Math.max(0, settings.volume)) * 0.35, time, 0.03)
  }

  return {
    analyser,

    update,

    play: async () => {
      await context.resume()
    },

    pause: async () => {
      await context.suspend()
    },

    dispose: () => {
      sample.disconnect()
      ambience.disconnect()

      if (context.state !== 'closed') {
        void context.close().catch(() => undefined)
      }
    },
  }
}
