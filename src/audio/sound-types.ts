export type SoundGroup = 'ui' | 'cards' | 'score' | 'effects' | 'tiers' | 'results'

/** The parameters of one ZzFX sound, by name. Times are in seconds and frequencies in hertz. */
export interface LayerSettings {
  volume: number
  frequency: number
  attack: number
  sustain: number
  release: number
  /** 0 sine, 1 triangle, 2 saw, 3 tan, 4 noise, 5 square. */
  shape: number
  /** Bends the wave. For a square, it is the duty cycle instead. */
  shapeCurve: number
  slide: number
  deltaSlide: number
  pitchJump: number
  pitchJumpTime: number
  repeatTime: number
  noise: number
  modulation: number
  bitCrush: number
  delay: number
  sustainVolume: number
  decay: number
  tremolo: number
  /** In hertz. Below 0 removes everything above the frequency, and above 0 everything below it. */
  filter: number
}

/** One voice of a sound. Settings that are missing use `LAYER_DEFAULTS`. */
export interface SoundLayer extends Partial<LayerSettings> {
  frequency: number
  /** When the layer starts, in seconds after the sound. */
  at?: number
}

export interface SoundPreset {
  group: SoundGroup
  /** From 0 to 1. Multiplies every layer. */
  volume: number
  /** The largest random change of the pitch, as a share. 0.02 is about a third of a semitone. */
  pitchVariation: number
  /** How many copies can sound at once. A new one then ends the oldest. */
  voices: number
  /** How much goes through the shared hall echo, from 0 to 1. */
  space: number
  layers: SoundLayer[]
}
