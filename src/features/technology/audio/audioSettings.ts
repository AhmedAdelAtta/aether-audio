export type EQBand = 'bass' | 'mid' | 'treble'

export interface AudioSettings {
  eq: Record<EQBand, number>
  volume: number
  ambience: number
  attenuation: number
  bypass: boolean
}

export const eqBands: {
  id: EQBand
  label: string
  frequency: string
}[] = [
  {
    id: 'bass',
    label: 'Bass',
    frequency: '160 Hz',
  },
  {
    id: 'mid',
    label: 'Midrange',
    frequency: '1 kHz',
  },
  {
    id: 'treble',
    label: 'Treble',
    frequency: '4 kHz',
  },
]

export const audioPresets = [
  {
    id: 'balanced',
    name: 'Balanced',
    eq: {
      bass: 0,
      mid: 0,
      treble: 0,
    },
  },
  {
    id: 'bass-boost',
    name: 'Bass boost',
    eq: {
      bass: 8,
      mid: -1,
      treble: 1,
    },
  },
  {
    id: 'clarity',
    name: 'Clarity',
    eq: {
      bass: -3,
      mid: 4,
      treble: 5,
    },
  },
  {
    id: 'warm',
    name: 'Warm',
    eq: {
      bass: 4,
      mid: 2,
      treble: -4,
    },
  },
]

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  eq: {
    bass: 0,
    mid: 0,
    treble: 0,
  },
  volume: 0.2,
  ambience: 0.4,
  attenuation: 0.5,
  bypass: false,
}
