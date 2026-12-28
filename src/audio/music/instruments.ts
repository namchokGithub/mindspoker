import {
  Filter,
  FMSynth,
  Gain,
  LFO,
  MembraneSynth,
  NoiseSynth,
  Panner,
  PolySynth,
  Synth,
  Volume,
  type ToneAudioNode,
} from './tone'

type Play = (notes: number[], duration: number, time: number, velocity: number) => void

interface Recipe {
  /** A new source with its way to play notes, which are given in hertz. */
  create: () => { source: Synth | PolySynth<Synth> | PolySynth<FMSynth> | NoiseSynth; play: Play }
  filter: BiquadFilterType
  /** The frequency of the filter in hertz. */
  cutoff: number
  pan?: number
  /** How far the pitch swings to each side, in cents. For a `Synth` only. */
  vibrato?: number
  /** The share that also goes to the reverb and the delay, from 0 to 1. */
  reverb: number
  delay?: number
}

const single = (source: Synth) => ({
  source,
  play: ((notes, duration, time, velocity) =>
    source.triggerAttackRelease(notes[0], duration, time, velocity)) as Play,
})

const several = (source: PolySynth<Synth> | PolySynth<FMSynth>) => ({
  source,
  play: ((notes, duration, time, velocity) =>
    source.triggerAttackRelease(notes, duration, time, velocity)) as Play,
})

/** Always the same note, however long the hit is written. */
const membrane = (source: MembraneSynth, note: string) => ({
  source,
  play: ((_notes, _duration, time, velocity) =>
    source.triggerAttackRelease(note, 0.1, time, velocity)) as Play,
})

const noise = (source: NoiseSynth) => ({
  source,
  play: ((_notes, _duration, time, velocity) =>
    source.triggerAttackRelease(0.03, time, velocity)) as Play,
})

/** The soft square wave of a 16-bit console: odd harmonics that fall away quickly. */
const SOFT_SQUARE = [1, 0.06, 0.26, 0.03, 0.1, 0.01, 0.04]

const recipes = {
  lead: {
    create: () =>
      single(
        new Synth({
          volume: -7,
          oscillator: { type: 'custom', partials: SOFT_SQUARE },
          envelope: { attack: 0.03, decay: 0.3, sustain: 0.65, release: 0.35 },
        }),
      ),
    filter: 'lowpass',
    cutoff: 2800,
    vibrato: 7,
    reverb: 0.35,
    delay: 0.18,
  },
  horn: {
    create: () =>
      single(
        new Synth({
          volume: -6,
          oscillator: { type: 'custom', partials: [1, 0.5, 0.3, 0.15, 0.08, 0.04] },
          envelope: { attack: 0.05, decay: 0.3, sustain: 0.7, release: 0.3 },
        }),
      ),
    filter: 'lowpass',
    cutoff: 1900,
    vibrato: 7,
    reverb: 0.4,
    delay: 0.12,
  },
  ocarina: {
    create: () =>
      single(
        new Synth({
          volume: -5,
          oscillator: { type: 'custom', partials: [1, 0.12, 0.1, 0.02] },
          envelope: { attack: 0.02, decay: 0.2, sustain: 0.6, release: 0.18 },
        }),
      ),
    filter: 'lowpass',
    cutoff: 2600,
    vibrato: 7,
    reverb: 0.3,
    delay: 0.15,
  },
  vibes: {
    create: () =>
      several(
        new PolySynth({
          volume: 6,
          voice: FMSynth,
          maxPolyphony: 6,
          options: {
            harmonicity: 4,
            modulationIndex: 1.2,
            modulation: { type: 'sine' },
            envelope: { attack: 0.004, decay: 1.8, sustain: 0.1, release: 0.9 },
            modulationEnvelope: { attack: 0.002, decay: 0.25, sustain: 0.1, release: 0.4 },
          },
        }),
      ),
    filter: 'lowpass',
    cutoff: 4000,
    pan: 0.1,
    reverb: 0.4,
    delay: 0.22,
  },
  bells: {
    create: () =>
      several(
        new PolySynth({
          volume: 5,
          voice: FMSynth,
          maxPolyphony: 8,
          options: {
            harmonicity: 3.01,
            modulationIndex: 2.2,
            modulation: { type: 'sine' },
            envelope: { attack: 0.003, decay: 1.6, sustain: 0, release: 1.2 },
            modulationEnvelope: { attack: 0.002, decay: 0.5, sustain: 0, release: 0.5 },
          },
        }),
      ),
    filter: 'lowpass',
    cutoff: 8000,
    pan: 0.3,
    reverb: 0.6,
    delay: 0.3,
  },
  keys: {
    create: () =>
      several(
        new PolySynth({
          volume: 3,
          voice: FMSynth,
          maxPolyphony: 12,
          options: {
            harmonicity: 1,
            modulationIndex: 1.1,
            modulation: { type: 'sine' },
            envelope: { attack: 0.006, decay: 1.6, sustain: 0.25, release: 0.7 },
            modulationEnvelope: { attack: 0.004, decay: 0.5, sustain: 0.15, release: 0.4 },
          },
        }),
      ),
    filter: 'lowpass',
    cutoff: 2400,
    pan: -0.2,
    reverb: 0.25,
  },
  harp: {
    create: () =>
      several(
        new PolySynth({
          volume: -3,
          maxPolyphony: 12,
          options: {
            oscillator: { type: 'custom', partials: [1, 0.35, 0.18, 0.09, 0.04] },
            envelope: { attack: 0.004, decay: 1.3, sustain: 0, release: 0.9 },
          },
        }),
      ),
    filter: 'lowpass',
    cutoff: 3600,
    pan: -0.25,
    reverb: 0.35,
    delay: 0.1,
  },
  pluck: {
    create: () =>
      several(
        new PolySynth({
          volume: -3,
          maxPolyphony: 12,
          options: {
            oscillator: { type: 'custom', partials: [1, 0.45, 0.28, 0.12, 0.06] },
            envelope: { attack: 0.003, decay: 0.55, sustain: 0, release: 0.3 },
          },
        }),
      ),
    filter: 'lowpass',
    cutoff: 2800,
    pan: -0.25,
    reverb: 0.3,
    delay: 0.08,
  },
  pad: {
    create: () =>
      several(
        new PolySynth({
          volume: -3,
          maxPolyphony: 12,
          options: {
            // Two waves slightly out of tune stand in for a chorus.
            oscillator: { type: 'fatsawtooth', count: 2, spread: 14 },
            envelope: { attack: 0.5, decay: 0.5, sustain: 0.8, release: 1.1 },
          },
        }),
      ),
    filter: 'lowpass',
    cutoff: 750,
    pan: 0.15,
    reverb: 0.45,
  },
  bass: {
    create: () =>
      single(
        new Synth({
          volume: -2,
          // The harmonics keep the bass audible on the speaker of a phone.
          oscillator: { type: 'custom', partials: [1, 0.55, 0.3, 0.12, 0.05] },
          envelope: { attack: 0.012, decay: 0.7, sustain: 0.45, release: 0.16 },
        }),
      ),
    filter: 'lowpass',
    cutoff: 700,
    reverb: 0.05,
  },
  kick: {
    create: () =>
      membrane(
        new MembraneSynth({
          volume: 2,
          pitchDecay: 0.03,
          octaves: 2,
          envelope: { attack: 0.004, decay: 0.28, sustain: 0, release: 0.1 },
        }),
        'B1',
      ),
    filter: 'lowpass',
    cutoff: 400,
    reverb: 0.12,
  },
  brush: {
    create: () =>
      noise(
        new NoiseSynth({
          volume: 12,
          noise: { type: 'pink' },
          envelope: { attack: 0.012, decay: 0.16, sustain: 0, release: 0.1 },
        }),
      ),
    filter: 'lowpass',
    cutoff: 3000,
    pan: 0.15,
    reverb: 0.25,
  },
  tick: {
    create: () =>
      noise(
        new NoiseSynth({
          volume: 22,
          noise: { type: 'pink' },
          envelope: { attack: 0.003, decay: 0.05, sustain: 0, release: 0.03 },
        }),
      ),
    filter: 'bandpass',
    cutoff: 4200,
    pan: -0.3,
    reverb: 0.12,
  },
} satisfies Record<string, Recipe>

export type InstrumentId = keyof typeof recipes

export interface Outputs {
  dry: ToneAudioNode
  reverb: ToneAudioNode
  delay: ToneAudioNode
}

export interface Instrument {
  play: Play
  volume: Volume
  dispose: () => void
}

export function createInstrument(id: InstrumentId, decibels: number, outputs: Outputs): Instrument {
  const recipe: Recipe = recipes[id]
  const { source, play } = recipe.create()
  const volume = new Volume(decibels)
  const nodes = [
    new Filter({ type: recipe.filter, frequency: recipe.cutoff, rolloff: -12 }),
    new Panner(recipe.pan ?? 0),
    volume,
  ]
  source.chain(...nodes, outputs.dry)

  const vibrato =
    recipe.vibrato && new LFO({ frequency: 5, min: -recipe.vibrato, max: recipe.vibrato })
  if (vibrato && source instanceof Synth) vibrato.connect(source.detune).start()

  // Taken after the volume, so the effects follow the volume of the part.
  const shares = [new Gain(recipe.reverb).connect(outputs.reverb)]
  if (recipe.delay) shares.push(new Gain(recipe.delay).connect(outputs.delay))
  volume.fan(...shares)

  return {
    play,
    volume,
    dispose: () => {
      ;[source, ...nodes, ...shares].forEach((node) => node.dispose())
      if (vibrato) vibrato.dispose()
    },
  }
}
