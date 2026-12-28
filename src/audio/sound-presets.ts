import type { SoundLayer, SoundPreset } from '@/audio/sound-types'
import type { PokerHandType } from '@/engine'

const SEMITONES_FROM_A = { 'C#': -8, D: -7, E: -5, 'F#': -3, G: -2, A: 0, B: 2 }

type Note = `${keyof typeof SEMITONES_FROM_A}${2 | 3 | 4 | 5 | 6 | 7}`

function hertz(note: Note): number {
  const name = note.slice(0, -1) as keyof typeof SEMITONES_FROM_A
  const octave = Number(note.slice(-1))
  return Math.round(44000 * 2 ** (SEMITONES_FROM_A[name] / 12 + octave - 4)) / 100
}

const round = (value: number) => Math.round(value * 1000) / 1000
const times = (value: number, factor: number) => round(value * factor)

/** Falls fast and then slowly, like a struck bell. The release of ZzFX alone is a straight line. */
const ring = (length: number, attack = 0.004) => ({
  attack,
  decay: times(length, 0.3),
  sustainVolume: 0.3,
  release: times(length, 0.7),
})

/** A small, pure tone: the smallest chime, and the sparkle on top of larger sounds. */
const glint = (note: Note, at: number, length: number, volume: number): SoundLayer => ({
  at: round(at),
  frequency: hertz(note),
  volume: round(volume),
  ...ring(length, 0.003),
})

/** A soft bell. The triangle gives it a warmer body than a glint. */
const bell = (note: Note, at: number, length: number, volume: number): SoundLayer => ({
  at: round(at),
  frequency: hertz(note),
  volume: round(volume),
  shape: 1,
  ...ring(length),
})

/** The full crystal chime: a bell with a slightly detuned copy, its octave, and a glassy strike. */
const chime = (note: Note, at: number, length: number, volume: number): SoundLayer[] => [
  bell(note, at, length, volume),
  {
    ...glint(note, at, times(length, 0.45), times(volume, 0.45)),
    frequency: times(hertz(note), 1.003),
  },
  {
    ...glint(note, at, times(length, 0.3), times(volume, 0.3)),
    frequency: times(hertz(note), 2),
  },
  {
    ...glint(note, at, times(length, 0.12), times(volume, 0.18)),
    frequency: times(hertz(note), 2.76),
  },
]

/**
 * The voice of a 16-bit console: a warm, rounded square wave. It is a bent sine, because the square
 * of ZzFX has hard steps that add false tones to higher notes.
 */
const chip = (note: Note, at: number, length: number, volume: number): SoundLayer => ({
  at: round(at),
  frequency: hertz(note),
  volume: round(volume),
  shapeCurve: 0.35,
  filter: -Math.round(Math.min(hertz(note) * 4, 2600)),
  ...ring(length, 0.008),
})

/** A soft choir voice that swells and trembles. It is a little flat, so it floats against the bells. */
const choir = (note: Note, at: number, length: number, volume: number): SoundLayer => ({
  at,
  frequency: times(hertz(note), 0.997),
  volume,
  shapeCurve: 0.6,
  attack: times(length, 0.25),
  sustain: times(length, 0.15),
  release: times(length, 0.6),
  tremolo: 0.15,
  repeatTime: 0.21,
  filter: -1800,
})

/** Paper or felt: noise in a band around a frequency, which can move to another one. */
const paper = (
  at: number,
  length: number,
  volume: number,
  from: number,
  to = from,
): SoundLayer => ({
  at,
  frequency: from,
  volume,
  noise: 3,
  attack: times(length, 0.25),
  release: times(length, 0.75),
  slide: times((to - from) / length, 1 / 500),
  filter: -Math.round(Math.max(from, to) * 1.6),
})

/**
 * A card that touches something: a tick of noise over the whole range of hearing, which is over in
 * about 10 ms. Noise in a narrow band, as in `paper`, has a pitch and sounds like wind. A higher
 * brightness is a thinner edge or a faster move.
 */
const touch = (at: number, volume: number, brightness: number, length = 0.018): SoundLayer => ({
  at: round(at),
  frequency: brightness,
  volume: round(volume),
  noise: 5,
  attack: 0.0005,
  decay: times(length, 0.25),
  sustainVolume: 0.2,
  release: times(length, 0.75),
})

/** A card that slides over the felt or another card: a thin, even hiss without low tones. */
const slide = (at: number, length: number, volume: number, peak = 0.6): SoundLayer => ({
  at: round(at),
  frequency: 5000,
  volume,
  noise: 5,
  attack: times(length, peak),
  release: times(length, 1 - peak),
  filter: 4800,
})

/** The table under a card that lands. It has no clear pitch, because it is over so soon. */
const table = (at: number, volume: number, frequency = 140): SoundLayer => ({
  at: round(at),
  frequency,
  volume,
  attack: 0.002,
  decay: 0.01,
  sustainVolume: 0.3,
  release: 0.022,
})

/** Something heavy that lands: a knock a fifth higher, and then its low note. */
const thud = (note: Note, at: number, length: number, volume: number): SoundLayer => ({
  at,
  frequency: times(hertz(note), 1.5),
  volume,
  pitchJump: times(hertz(note), -0.5),
  pitchJumpTime: 0.014,
  ...ring(length),
})

/**
 * Every sound effect of the game, as data. Notes are in D major pentatonic (D E F♯ A B), like the
 * music. Only errors, a lost run, and a raise of an opponent use darker ones.
 */
export const soundPresets = {
  'ui-tap': {
    group: 'ui',
    volume: 0.31,
    pitchVariation: 0.03,
    voices: 5,
    space: 0.07,
    layers: [
      {
        frequency: 785.61,
        volume: 0.3,
        shape: 5,
        decay: 0.024,
        sustainVolume: 0.04,
        release: 0.03,
        filter: -2000,
      },
    ],
  },
  'ui-toggle': {
    group: 'ui',
    volume: 0.2,
    pitchVariation: 0.01,
    voices: 2,
    space: 0.04,
    layers: [
      chip('A4', 0, 0.08, 0.4),
      chip('E5', 0.055, 0.13, 0.4),
      glint('E6', 0.055, 0.12, 0.15),
    ],
  },
  'ui-open': {
    group: 'ui',
    volume: 0.19,
    pitchVariation: 0.01,
    voices: 1,
    space: 0.15,
    layers: [
      paper(0, 0.2, 0.15, 700, 1600),
      bell('D5', 0, 0.2, 0.4),
      bell('F#5', 0.05, 0.22, 0.45),
      ...chime('A5', 0.1, 0.32, 0.5),
    ],
  },
  'ui-close': {
    group: 'ui',
    volume: 0.18,
    pitchVariation: 0.01,
    voices: 1,
    space: 0.12,
    layers: [
      paper(0, 0.2, 0.15, 1600, 700),
      bell('A5', 0, 0.2, 0.4),
      bell('F#5', 0.05, 0.22, 0.45),
      ...chime('D5', 0.1, 0.28, 0.5),
    ],
  },
  'ui-error': {
    group: 'ui',
    volume: 0.25,
    pitchVariation: 0.01,
    voices: 1,
    space: 0.05,
    layers: [
      chip('G4', 0, 0.12, 0.35),
      chip('C#4', 0, 0.12, 0.4),
      chip('G4', 0.12, 0.2, 0.25),
      chip('C#4', 0.12, 0.22, 0.4),
    ],
  },
  'card-select': {
    group: 'cards',
    volume: 0.31,
    pitchVariation: 0.08,
    voices: 5,
    space: 0.02,
    layers: [
      // The card slides up between the others and clicks free.
      slide(0, 0.055, 0.09, 0.75),
      touch(0.04, 0.6, 2200),
      touch(0.052, 0.35, 1100),
    ],
  },
  'card-deselect': {
    group: 'cards',
    volume: 0.32,
    pitchVariation: 0.08,
    voices: 5,
    space: 0.02,
    layers: [
      // Slides back down, and rests on the table.
      slide(0, 0.05, 0.12, 0.4),
      touch(0.036, 0.45, 950),
      table(0.038, 0.4),
    ],
  },
  'card-deal': {
    group: 'cards',
    volume: 0.25,
    pitchVariation: 0.08,
    voices: 8,
    space: 0.02,
    layers: [
      // Slides off the deck. One edge lands first, and then the whole card.
      slide(0, 0.06, 0.13, 0.8),
      touch(0.044, 0.6, 2000),
      touch(0.057, 0.55, 1000),
      table(0.057, 0.55),
    ],
  },
  'card-flip': {
    group: 'cards',
    volume: 0.26,
    pitchVariation: 0.07,
    voices: 8,
    space: 0.02,
    layers: [
      // A finger bends the edge until it springs free. Then the card lands flat.
      touch(0, 0.2, 1500, 0.01),
      touch(0.018, 0.6, 2400),
      slide(0.02, 0.065, 0.08, 0.5),
      touch(0.08, 0.65, 1700),
      touch(0.09, 0.4, 950),
      table(0.082, 0.5, 155),
    ],
  },
  'card-play': {
    group: 'cards',
    volume: 0.32,
    pitchVariation: 0.04,
    voices: 2,
    space: 0.06,
    layers: [
      // Five cards slide forward and slap down, not quite together.
      slide(0, 0.13, 0.13, 0.85),
      touch(0.112, 0.8, 1900, 0.024),
      table(0.114, 0.9, 110),
      touch(0.123, 0.5, 2300),
      touch(0.139, 0.5, 1050),
      table(0.141, 0.4, 140),
      touch(0.163, 0.22, 2000),
      slide(0.12, 0.13, 0.08, 0.1),
    ],
  },
  'card-discard': {
    group: 'cards',
    volume: 0.42,
    pitchVariation: 0.06,
    voices: 3,
    space: 0.04,
    layers: [
      // A push, and then the cards slide away over the felt and stop.
      touch(0, 0.65, 1900),
      table(0.002, 0.3),
      slide(0.01, 0.24, 0.12, 0.35),
      touch(0.022, 0.3, 2400),
      touch(0.118, 0.16, 2100),
      touch(0.215, 0.35, 1000),
      table(0.217, 0.25),
    ],
  },
  'deck-shuffle': {
    group: 'cards',
    volume: 0.35,
    pitchVariation: 0.04,
    voices: 1,
    space: 0.04,
    layers: [
      // The riffle: single cards snap down, faster and faster.
      slide(0, 0.45, 0.05, 0.7),
      ...Array.from({ length: 34 }, (_, index) =>
        touch(
          0.44 * (1 - (1 - index / 34) ** 1.5) + (index % 3) * 0.0025,
          [0.4, 0.22, 0.34, 0.16, 0.28][index % 5],
          1500 + ((index * 7) % 5) * 220,
          0.012,
        ),
      ),
      // The halves are pushed into each other, and the deck is knocked on the table twice.
      slide(0.46, 0.15, 0.14, 0.7),
      touch(0.61, 0.6, 1700, 0.024),
      table(0.612, 0.7, 120),
      touch(0.7, 0.45, 1050),
      table(0.702, 0.5, 130),
    ],
  },
  'score-chips': {
    group: 'score',
    volume: 0.22,
    pitchVariation: 0.005,
    voices: 6,
    space: 0.15,
    layers: [
      glint('A5', 0, 0.16, 0.6),
      { ...glint('A5', 0, 0.05, 0.12), frequency: times(hertz('A5'), 2.76) },
      glint('E6', 0.02, 0.14, 0.2),
    ],
  },
  'score-multiplier': {
    group: 'score',
    volume: 0.23,
    pitchVariation: 0.005,
    voices: 3,
    space: 0.25,
    layers: [
      chip('D4', 0, 0.3, 0.3),
      chip('A4', 0, 0.3, 0.25),
      bell('D5', 0, 0.35, 0.45),
      bell('A5', 0.03, 0.38, 0.4),
      glint('D6', 0.06, 0.36, 0.2),
      glint('F#6', 0.09, 0.34, 0.14),
      glint('A6', 0.12, 0.32, 0.08),
    ],
  },
  'score-total': {
    group: 'score',
    volume: 0.27,
    pitchVariation: 0.01,
    voices: 1,
    space: 0.25,
    layers: [
      paper(0, 0.12, 0.4, 900, 500),
      thud('D3', 0, 0.35, 0.65),
      chip('D3', 0, 0.45, 0.22),
      chip('A3', 0, 0.45, 0.25),
      bell('D4', 0, 0.6, 0.5),
      ...chime('D5', 0.015, 0.6, 0.45),
    ],
  },
  'score-target': {
    group: 'score',
    volume: 0.46,
    pitchVariation: 0,
    voices: 1,
    space: 0.35,
    layers: [
      chip('D4', 0, 0.3, 0.3),
      bell('A4', 0, 0.25, 0.4),
      bell('D5', 0.06, 0.25, 0.4),
      bell('F#5', 0.12, 0.25, 0.4),
      bell('A5', 0.18, 0.3, 0.4),
      ...chime('D6', 0.26, 0.75, 0.42),
      bell('F#5', 0.26, 0.55, 0.3),
      chip('D4', 0.26, 0.42, 0.35),
      chip('A4', 0.26, 0.42, 0.28),
      glint('F#6', 0.34, 0.5, 0.12),
      glint('A6', 0.42, 0.5, 0.09),
      glint('D7', 0.5, 0.5, 0.05),
    ],
  },
  'effect-bonus': {
    group: 'effects',
    volume: 0.32,
    pitchVariation: 0.01,
    voices: 3,
    space: 0.2,
    layers: [
      bell('A5', 0, 0.12, 0.35),
      ...chime('F#6', 0.055, 0.45, 0.4),
      // Close, uneven partials sound like metal.
      { ...glint('F#6', 0.055, 0.2, 0.1), frequency: times(hertz('F#6'), 1.51) },
      bell('D5', 0.055, 0.3, 0.25),
    ],
  },
  'effect-power': {
    group: 'effects',
    volume: 0.22,
    pitchVariation: 0.01,
    voices: 2,
    space: 0.2,
    layers: [
      {
        frequency: hertz('D3'),
        volume: 0.5,
        shapeCurve: 0.6,
        attack: 0.16,
        release: 0.1,
        slide: times(hertz('D3') / 0.2, 1 / 500),
        filter: -1400,
      },
      thud('D3', 0.18, 0.3, 0.6),
      chip('D4', 0.18, 0.4, 0.45),
      chip('A4', 0.18, 0.4, 0.35),
      chip('F#5', 0.18, 0.35, 0.2),
      bell('D5', 0.18, 0.42, 0.3),
    ],
  },
  'effect-crystal': {
    group: 'effects',
    volume: 0.18,
    pitchVariation: 0.01,
    voices: 2,
    space: 0.3,
    layers: (['B5', 'F#6'] as const).flatMap((note, index) => [
      glint(note, index * 0.045, 0.8, 0.5 - index * 0.15),
      {
        ...glint(note, index * 0.045, 0.5, 0.28),
        frequency: times(hertz(note), 1.004),
      },
      {
        ...glint(note, index * 0.045, 0.3, 0.15 - index * 0.06),
        frequency: times(hertz(note), 2.76),
      },
      {
        ...glint(note, index * 0.045, 0.15, 0.06 - index * 0.03),
        frequency: times(hertz(note), 5.4),
      },
    ]),
  },
  'effect-echo': {
    group: 'effects',
    volume: 0.41,
    pitchVariation: 0.01,
    voices: 2,
    space: 0.3,
    layers: [1, 0.55, 0.3, 0.16, 0.08].flatMap((share, index) => [
      bell('E5', times(index, 0.17), 0.2, times(0.4, share)),
      bell('B5', times(index, 0.17) + 0.05, 0.3, times(0.5, share)),
      glint('B6', times(index, 0.17) + 0.05, 0.15, times(0.08, share)),
    ]),
  },
  'effect-wild': {
    group: 'effects',
    volume: 0.36,
    pitchVariation: 0.01,
    voices: 2,
    space: 0.2,
    layers: [
      // Every note has another color, like the four suits.
      bell('D5', 0, 0.16, 0.5),
      chip('B4', 0.08, 0.16, 0.45),
      ...chime('A5', 0.16, 0.18, 0.4),
      {
        ...glint('F#5', 0.24, 0.36, 0.4),
        shapeCurve: 0.5,
        tremolo: 0.25,
        repeatTime: 0.06,
        filter: -2600,
      },
      glint('F#6', 0.24, 0.3, 0.12),
    ],
  },
  'effect-modifier': {
    group: 'effects',
    volume: 0.17,
    pitchVariation: 0.01,
    voices: 3,
    space: 0.25,
    layers: [
      choir('E4', 0, 0.5, 0.6),
      choir('B4', 0.03, 0.5, 0.5),
      { ...bell('F#5', 0.1, 0.45, 0.4), attack: 0.03 },
      glint('E6', 0.18, 0.4, 0.14),
      glint('B6', 0.24, 0.35, 0.07),
    ],
  },
  'evolve-cast': {
    group: 'effects',
    volume: 0.32,
    pitchVariation: 0,
    voices: 1,
    space: 0.3,
    layers: [
      { ...paper(0, 0.8, 0.1, 500, 1800), attack: 0.65, release: 0.15 },
      // One voice glides up an octave under two that swell.
      {
        frequency: hertz('D4'),
        volume: 0.14,
        shape: 1,
        attack: 0.65,
        release: 0.17,
        slide: times(hertz('D4') / 0.82, 1 / 500),
      },
      ...(['D4', 'A4'] as const).map((note) => ({
        ...choir(note, 0, 0.82, 0.25),
        attack: 0.65,
        sustain: 0,
        release: 0.17,
      })),
      // The sparks come closer together until the magic is ready.
      ...(['D5', 'E5', 'F#5', 'A5', 'B5', 'D6', 'E6', 'F#6', 'A6'] as const).map((note, index) =>
        glint(note, times(0.68, 1 - (1 - index / 8) ** 1.6), 0.18, 0.14 + index * 0.02),
      ),
    ],
  },
  'evolve-power': {
    group: 'effects',
    volume: 0.28,
    pitchVariation: 0,
    voices: 1,
    space: 0.3,
    layers: [
      thud('D3', 0, 0.35, 0.6),
      chip('D3', 0, 0.5, 0.25),
      chip('A3', 0, 0.45, 0.36),
      chip('D4', 0, 0.45, 0.36),
      chip('F#4', 0.02, 0.45, 0.3),
      chip('A4', 0.04, 0.45, 0.25),
      ...chime('D5', 0.06, 0.75, 0.5),
      glint('A5', 0.1, 0.5, 0.22),
    ],
  },
  'evolve-resonance': {
    group: 'effects',
    volume: 0.51,
    pitchVariation: 0,
    voices: 1,
    space: 0.35,
    layers: [
      // One card calls, the other answers an octave higher, and then both sound together.
      ...chime('A4', 0, 0.4, 0.45),
      ...chime('A5', 0.2, 0.4, 0.4),
      ...[1, 1.006, 1.5, 1.509].map((ratio) => ({
        at: 0.4,
        frequency: times(hertz('A4'), ratio),
        volume: ratio < 1.4 ? 0.35 : 0.2,
        shape: 1,
        ...ring(0.7, 0.03),
      })),
      glint('A5', 0.4, 0.5, 0.2),
      glint('E6', 0.42, 0.45, 0.1),
    ],
  },
  'evolve-vigil': {
    group: 'effects',
    volume: 0.18,
    pitchVariation: 0,
    voices: 1,
    space: 0.35,
    layers: [
      choir('B3', 0, 1.1, 0.6),
      choir('F#4', 0.05, 1, 0.5),
      choir('B4', 0.1, 0.8, 0.28),
      ...chime('D5', 0.25, 0.8, 0.3),
      glint('F#6', 0.45, 0.5, 0.05),
    ],
  },
  'evolve-tribute': {
    group: 'effects',
    volume: 0.46,
    pitchVariation: 0,
    voices: 1,
    space: 0.3,
    layers: [
      paper(0, 0.3, 0.2, 1400, 500),
      // Three coins, for the three it pays.
      ...chime('D6', 0.05, 0.3, 0.35),
      ...chime('B5', 0.19, 0.3, 0.35),
      ...chime('A5', 0.33, 0.6, 0.38),
      bell('D4', 0.33, 0.45, 0.36),
      bell('F#4', 0.33, 0.45, 0.31),
    ],
  },
  'tier-highCard': {
    group: 'tiers',
    volume: 0.365,
    pitchVariation: 0.01,
    voices: 2,
    space: 0.35,
    layers: chime('D5', 0, 0.35, 0.6),
  },
  'tier-pair': {
    group: 'tiers',
    volume: 0.34,
    pitchVariation: 0.01,
    voices: 1,
    space: 0.35,
    layers: [...chime('F#5', 0, 0.22, 0.5), ...chime('F#5', 0.15, 0.38, 0.6)],
  },
  'tier-twoPair': {
    group: 'tiers',
    volume: 0.357,
    pitchVariation: 0.01,
    voices: 1,
    space: 0.36,
    layers: [
      bell('D5', 0, 0.18, 0.5),
      bell('D5', 0.12, 0.24, 0.55),
      ...chime('A5', 0.3, 0.2, 0.45),
      ...chime('A5', 0.42, 0.4, 0.55),
      chip('D4', 0.42, 0.35, 0.2),
    ],
  },
  'tier-threeOfAKind': {
    group: 'tiers',
    volume: 0.289,
    pitchVariation: 0,
    voices: 1,
    space: 0.37,
    layers: [
      // The same note three times, over a chord that grows.
      bell('A5', 0, 0.2, 0.5),
      bell('A5', 0.14, 0.2, 0.5),
      ...chime('A5', 0.28, 0.58, 0.55),
      chip('D4', 0, 0.2, 0.25),
      chip('D4', 0.14, 0.2, 0.25),
      bell('F#4', 0.14, 0.2, 0.25),
      chip('D4', 0.28, 0.38, 0.3),
      bell('F#4', 0.28, 0.45, 0.3),
      bell('D5', 0.28, 0.45, 0.3),
    ],
  },
  'tier-straight': {
    group: 'tiers',
    volume: 0.289,
    pitchVariation: 0,
    voices: 1,
    space: 0.38,
    layers: [
      ...(['D5', 'E5', 'F#5', 'A5'] as const).flatMap((note, index) => [
        bell(note, times(index, 0.09), 0.24, 0.45 + index * 0.03),
        glint(note, times(index, 0.09), 0.12, 0.1),
      ]),
      ...chime('B5', 0.36, 0.62, 0.55),
      chip('D4', 0, 0.36, 0.25),
      chip('B3', 0.36, 0.42, 0.3),
      chip('F#4', 0.36, 0.42, 0.25),
      bell('D5', 0.36, 0.42, 0.25),
    ],
  },
  'tier-flush': {
    group: 'tiers',
    volume: 0.255,
    pitchVariation: 0,
    voices: 1,
    space: 0.4,
    layers: [
      // Five notes of one color, strummed like a harp, that shimmer together.
      ...(['D4', 'A4', 'D5', 'F#5', 'A5'] as const).flatMap((note, index) => [
        bell(note, times(index, 0.022), 0.9, 0.4),
        {
          ...glint(note, times(index, 0.022), 0.5, 0.32),
          frequency: times(hertz(note), 2.006),
          attack: 0.12,
          tremolo: 0.35,
          repeatTime: round(0.11 + index * 0.012),
        },
      ]),
      chip('D3', 0, 0.6, 0.2),
    ],
  },
  'tier-fullHouse': {
    group: 'tiers',
    volume: 0.306,
    pitchVariation: 0,
    voices: 1,
    space: 0.42,
    layers: [
      ...[0, 0.12, 0.24].flatMap((at, index) => [
        bell('D5', at, 0.24, 0.45),
        bell('A4', at, 0.24, 0.3),
        chip('D4', at, 0.2, 0.25 + index * 0.02),
      ]),
      thud('D3', 0.44, 0.2, 0.4),
      bell('B5', 0.44, 0.22, 0.45),
      bell('F#5', 0.44, 0.22, 0.35),
      thud('D3', 0.6, 0.35, 0.4),
      ...chime('B5', 0.6, 0.7, 0.5),
      bell('F#5', 0.6, 0.55, 0.4),
      chip('B3', 0.6, 0.42, 0.32),
      chip('F#4', 0.6, 0.42, 0.3),
      glint('F#6', 0.66, 0.4, 0.12),
    ],
  },
  'tier-fourOfAKind': {
    group: 'tiers',
    volume: 0.289,
    pitchVariation: 0,
    voices: 1,
    space: 0.44,
    layers: [
      // Four strikes of one note, each heavier than the last.
      ...[0, 0.15, 0.3].flatMap((at, index) => [
        bell('D5', at, 0.26, 0.4 + index * 0.05),
        bell('D4', at, 0.26, 0.25 + index * 0.07),
        thud('D3', at, 0.2, 0.2 + index * 0.08),
      ]),
      ...chime('D5', 0.45, 0.95, 0.55),
      bell('D6', 0.45, 0.6, 0.3),
      thud('D3', 0.45, 0.35, 0.4),
      chip('D3', 0.45, 0.48, 0.24),
      chip('A3', 0.45, 0.48, 0.28),
      chip('F#4', 0.45, 0.48, 0.26),
      bell('A5', 0.47, 0.7, 0.33),
      glint('A6', 0.55, 0.5, 0.12),
    ],
  },
  'tier-straightFlush': {
    group: 'tiers',
    volume: 0.348,
    pitchVariation: 0,
    voices: 1,
    space: 0.47,
    layers: [
      // The run of the straight in two octaves, that ends in the shimmer of the flush.
      ...(['D', 'E', 'F#', 'A', 'B'] as const).flatMap((name, index) => [
        bell(`${name}5`, times(index, 0.075), 0.26, 0.4 + index * 0.02),
        chip(`${name}4`, times(index, 0.075), 0.15, 0.27),
      ]),
      thud('D3', 0.375, 0.4, 0.45),
      ...chime('D6', 0.375, 1.6, 0.46),
      ...(['A4', 'D5', 'F#5'] as const).map((note, index) => ({
        ...bell(note, 0.375, 0.9, 0.34),
        tremolo: 0.3,
        repeatTime: round(0.11 + index * 0.012),
      })),
      choir('D4', 0.375, 1.1, 0.28),
      chip('D3', 0.375, 0.6, 0.22),
      ...(['F#6', 'A6', 'D7'] as const).map((note, index) =>
        glint(note, 0.55 + index * 0.13, 0.4, 0.16 - index * 0.03),
      ),
    ],
  },
  'tier-royalStraightFlush': {
    group: 'tiers',
    volume: 0.48,
    pitchVariation: 0,
    voices: 1,
    space: 0.42,
    layers: [
      // A deep bell opens the arpeggio, and a second one crowns it.
      bell('D3', 0, 0.7, 0.45),
      { ...glint('D3', 0, 0.35, 0.16), frequency: times(hertz('D3'), 2.76) },
      ...(['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5'] as const).map((note, index) =>
        bell(note, times(index, 0.1), 0.36, 0.36 + index * 0.02),
      ),
      thud('D3', 0.62, 0.5, 0.45),
      bell('D3', 0.62, 0.85, 0.3),
      ...chime('D6', 0.62, 2.1, 0.24),
      // Rounder than the other choirs, and each voice trembles at its own speed. Together they would
      // pulse, which is harsh in such a long chord.
      ...(
        [
          ['D4', 1.75, 0.34],
          ['A4', 1.55, 0.26],
          ['F#5', 1.35, 0.13],
        ] as const
      ).map(([note, length, volume], index) => ({
        ...choir(note, 0.55, length, volume),
        shapeCurve: 0.9,
        tremolo: 0.07,
        repeatTime: round(0.23 + index * 0.047),
        filter: -1200,
      })),
      ...(['F#6', 'A6', 'D7', 'A6'] as const).map((note, index) =>
        glint(note, 0.8 + index * 0.17, 0.42, 0.1 - index * 0.015),
      ),
    ],
  },
  'reward-choose': {
    group: 'results',
    volume: 0.33,
    pitchVariation: 0.01,
    voices: 1,
    space: 0.25,
    layers: [
      bell('A4', 0, 0.3, 0.35),
      bell('E5', 0.07, 0.3, 0.4),
      ...chime('A5', 0.14, 0.55, 0.45),
      bell('D5', 0.14, 0.5, 0.25),
      glint('F#6', 0.24, 0.4, 0.1),
    ],
  },
  coins: {
    group: 'results',
    volume: 0.41,
    pitchVariation: 0.03,
    voices: 3,
    space: 0.15,
    layers: [
      ...(
        [
          ['A5', 0, 0.4],
          ['F#6', 0.06, 0.3],
          ['D6', 0.17, 0.35],
          ['B5', 0.22, 0.25],
          ['F#6', 0.35, 0.22],
        ] as const
      ).flatMap(([note, at, volume]) => [
        bell(note, at, 0.16, volume),
        {
          ...glint(note, at, 0.06, times(volume, 0.3)),
          frequency: times(hertz(note), 2.41),
        },
      ]),
    ],
  },
  'shop-open': {
    group: 'results',
    volume: 0.31,
    pitchVariation: 0,
    voices: 1,
    space: 0.25,
    layers: [
      // The small bell above the door.
      ...chime('F#5', 0, 0.35, 0.4),
      ...chime('A5', 0.13, 0.35, 0.4),
      ...chime('E5', 0.3, 0.6, 0.45),
      bell('A4', 0.3, 0.5, 0.3),
      glint('B6', 0.42, 0.35, 0.06),
    ],
  },
  'shop-buy': {
    group: 'results',
    volume: 0.31,
    pitchVariation: 0.01,
    voices: 2,
    space: 0.2,
    layers: [
      bell('F#6', 0, 0.12, 0.25),
      bell('D6', 0.06, 0.14, 0.25),
      chip('D4', 0.15, 0.25, 0.3),
      bell('A4', 0.15, 0.3, 0.35),
      ...chime('D5', 0.15, 0.45, 0.45),
    ],
  },
  'shop-reroll': {
    group: 'results',
    volume: 0.18,
    pitchVariation: 0.02,
    voices: 2,
    space: 0.12,
    layers: [
      paper(0, 0.17, 0.4, 700, 1700),
      paper(0.15, 0.17, 0.4, 1700, 800),
      ...(['A4', 'E5', 'B4', 'F#5', 'D5', 'A5'] as const).map((note, index) =>
        bell(note, times(index, 0.05), index === 5 ? 0.3 : 0.12, 0.35),
      ),
    ],
  },
  'shop-remove': {
    group: 'results',
    volume: 0.13,
    pitchVariation: 0.01,
    voices: 1,
    space: 0.2,
    layers: [
      paper(0, 0.4, 0.5, 1700, 500),
      bell('B5', 0, 0.2, 0.25),
      bell('F#5', 0.09, 0.22, 0.25),
      bell('D5', 0.18, 0.26, 0.25),
      bell('B4', 0.27, 0.4, 0.28),
    ],
  },
  'contract-accept': {
    group: 'results',
    volume: 0.21,
    pitchVariation: 0,
    voices: 1,
    space: 0.25,
    layers: [
      // Two strokes of a quill, the seal in the wax, and then the magic that binds it.
      paper(0, 0.09, 0.25, 1500, 2300),
      paper(0.1, 0.12, 0.25, 2300, 1500),
      paper(0.28, 0.08, 0.5, 700, 450),
      thud('D3', 0.28, 0.25, 0.9),
      chip('D3', 0.28, 0.3, 0.25),
      ...chime('A4', 0.36, 0.6, 0.3),
      ...chime('E5', 0.42, 0.6, 0.35),
    ],
  },
  'opponent-raise': {
    group: 'results',
    volume: 0.19,
    pitchVariation: 0,
    voices: 1,
    space: 0.4,
    layers: [
      thud('B2', 0, 0.4, 0.7),
      chip('B2', 0, 0.45, 0.4),
      chip('F#3', 0, 0.45, 0.3),
      thud('C#3', 0.3, 0.6, 0.7),
      chip('C#3', 0.3, 0.62, 0.4),
      chip('G3', 0.3, 0.62, 0.35),
      choir('C#4', 0.25, 0.8, 0.5),
      choir('G4', 0.25, 0.8, 0.4),
    ],
  },
  'quest-complete': {
    group: 'results',
    volume: 0.33,
    pitchVariation: 0,
    voices: 1,
    space: 0.35,
    layers: [
      bell('B4', 0, 0.16, 0.45),
      bell('E5', 0.1, 0.16, 0.45),
      chip('E4', 0, 0.25, 0.25),
      ...chime('A5', 0.2, 0.4, 0.4),
      ...chime('F#5', 0.42, 0.75, 0.5),
      bell('D5', 0.42, 0.55, 0.3),
      chip('D4', 0.42, 0.42, 0.3),
      chip('A4', 0.42, 0.42, 0.22),
      glint('D6', 0.5, 0.5, 0.12),
      glint('A6', 0.6, 0.45, 0.06),
    ],
  },
  'round-won': {
    group: 'results',
    volume: 0.39,
    pitchVariation: 0,
    voices: 1,
    space: 0.4,
    layers: [
      chip('A4', 0, 0.26, 0.4),
      chip('D4', 0, 0.26, 0.3),
      chip('B4', 0.2, 0.14, 0.35),
      chip('D5', 0.3, 0.14, 0.4),
      chip('B3', 0.2, 0.24, 0.3),
      bell('A5', 0, 0.26, 0.25),
      bell('B5', 0.2, 0.14, 0.25),
      bell('D6', 0.3, 0.14, 0.25),
      thud('D3', 0.42, 0.4, 0.45),
      chip('D3', 0.42, 0.52, 0.24),
      chip('A3', 0.42, 0.52, 0.26),
      chip('D4', 0.42, 0.52, 0.25),
      chip('F#5', 0.42, 0.52, 0.35),
      ...chime('F#5', 0.42, 0.95, 0.4),
      bell('A5', 0.44, 0.6, 0.3),
      glint('D6', 0.55, 0.5, 0.16),
      glint('A6', 0.65, 0.45, 0.09),
    ],
  },
  'run-won': {
    group: 'results',
    volume: 0.49,
    pitchVariation: 0,
    voices: 1,
    space: 0.5,
    layers: [
      chip('D4', 0, 0.3, 0.35),
      chip('F#4', 0, 0.3, 0.25),
      bell('D5', 0, 0.3, 0.45),
      bell('A5', 0.2, 0.3, 0.45),
      chip('A4', 0.2, 0.3, 0.3),
      bell('F#5', 0.4, 0.2, 0.4),
      bell('B5', 0.53, 0.45, 0.45),
      chip('B3', 0.53, 0.4, 0.35),
      chip('F#4', 0.53, 0.4, 0.3),
      bell('E5', 0.8, 0.2, 0.4),
      bell('A5', 0.9, 0.2, 0.42),
      thud('D3', 1.02, 0.5, 0.5),
      chip('D3', 1.02, 0.65, 0.24),
      chip('A3', 1.02, 0.65, 0.25),
      choir('D4', 0.95, 1.4, 0.38),
      choir('F#5', 0.98, 1.2, 0.28),
      ...chime('D6', 1.02, 1.9, 0.46),
      bell('A5', 1.04, 1.05, 0.3),
      glint('F#6', 1.25, 0.45, 0.18),
      glint('A6', 1.42, 0.45, 0.13),
      glint('D7', 1.59, 0.45, 0.08),
    ],
  },
  'run-lost': {
    group: 'results',
    volume: 0.28,
    pitchVariation: 0,
    voices: 1,
    space: 0.45,
    layers: [
      choir('B3', 0, 0.85, 0.34),
      choir('F#4', 0, 0.85, 0.3),
      choir('G3', 0.75, 1.1, 0.38),
      choir('D4', 0.75, 1.15, 0.32),
      bell('F#5', 0, 0.55, 0.4),
      bell('E5', 0.28, 0.55, 0.4),
      bell('D5', 0.56, 0.55, 0.4),
      ...chime('B4', 0.88, 1.3, 0.42),
    ],
  },
} satisfies Record<string, SoundPreset> & Record<`tier-${PokerHandType}`, SoundPreset>

export type SoundId = keyof typeof soundPresets
