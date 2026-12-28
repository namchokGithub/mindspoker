import type { Section, Track } from '../score'

const DRUMS = {
  kick: 'x:10? x:6?',
  brush: '-:4 x:8 x:2 x?',
  ride: 'x:4? x:2 x? x:4? x:2 x?',
}

// B dorian. The first two chords, a fourth apart, do not resolve, which keeps the hand open.
const a: Section = {
  chords: `E3 A3 D4 F#4 | D3 G#3 C#4 F#4 | E3 A3 D4 F#4 | D3 G#3 C#4 F#4 |
    D3 A3 B3 F#4 | C#3 A3 B3 E4 | D3 G3 B3 F#4 | E3 B3 C#4 F#4 / E3 A#3 C#4 F#4`,
  parts: {
    ...DRUMS,
    lead: `-:4 F#4 B4 C#5 | E5:6 C#5:2 B4:6 -:2 | -:8 A4:4 B4 | G#4:10 -:6 |
      -:4 B4 D5 F#5 | E5:8 C#5:4 A4 | B4:6 D5:2 E5:6 -:2 | C#5:8 A#4:6 -:2`,
    bells: '-:16 | -:16 | -:16 | -:10 F#5:2 B5 C#6? | -:16 | -:16 | -:16 | -:10 C#6:2 A#5 F#5?',
    keys: '*:6 *:8? -:2 | -:6 *:8 -:2',
    bass: `B2:6 B2:2? F#2:4 - | E2:6 B2:2? E2:4 - | B2:6 F#2:2? B2:4 D3 | E2:6 B2:2? E2:4 F#2 |
      G2:6 D3:2? G2:8 | F#2:6 C#3:2? F#2:8 | E2:6 B2:2? E2:8 | F#2:6 C#3:2? F#2:4 A#2`,
  },
}

/** The bells answer an empty table. */
const aBells: Section = {
  ...a,
  parts: {
    ...a.parts,
    bells: `-:4 F#5 B5 C#6 | -:16 | -:16 | -:10 F#5:2 B5 C#6? |
      -:4 B5 D6 F#6 | E6:8 -:8 | -:16 | -:10 C#6:2 A#5 F#5?`,
  },
}

/** The bass falls by half steps from A to F#. */
const a2: Section = {
  chords: `E3 A3 D4 F#4 | D3 G#3 C#4 F#4 | D3 A3 D4 F#4 | D3 B3 D4 F#4 |
    D3 B3 D4 F#4 | E3 A#3 C#4 F#4 | D3 A3 C#4 F#4 | D3 G#3 B3 F#4`,
  parts: {
    ...DRUMS,
    lead: `-:4 F#4 B4 C#5 | E5:6 F#5:2 C#5:6 -:2 | -:8 D5:4 A4 | B4:12 -:4 |
      -:4 D5 F#5:6 D5:2 | E5:6 C#5:2 A#4:8 | B4:12 -:4 | -:16`,
    bells: '-:16 | -:16 | -:16 | -:10 F#5:2 B5 D6? | -:16 | -:16 | -:16 | -:4 D6 B5 G#5?',
    keys: '*:6 *:8? -:2 | -:6 *:8 -:2 | *:6 *:8? -:2 | *:6 *:8? -:2',
    bass: `B2:6 B2:2? F#2:4 - | E2:6 B2:2? E2:4 F#2 | A2:12 D3:4? | G#2:12 D3:4? |
      G2:12 D3:4? | F#2:6 C#3:2? F#2:4 C#3 | B2:6 F#2:2? B2:8 | B2:6 F#2:2? B2:4 A2`,
  },
}

const b: Section = {
  chords: `D3 A3 B3 F#4 | E3 A3 C#4 F#4 | E3 A3 C#4 G#4 | D3 A3 D4 F#4 |
    D3 G3 B3 F#4 | C#3 G#3 B3 G#4 | E3 B3 C#4 F#4 | E3 A#3 C#4 F#4`,
  parts: {
    ...DRUMS,
    lead: `F#5:8 D5:4 B4 | C#5:6 D5:2 E5:6 -:2 | -:4 E5 C#5 B4 | D5:10 -:6 |
      -:4 E5 D5 B4 | G#4:8 B4:4 C#5 | B4:10 -:6 | A#4:6 C#5:2 -:8`,
    bells: '-:16 | -:16 | -:16 | -:10 A5:2 D6 F#6? | -:16 | -:16 | -:8 C#6:4 E6? | -:16',
    keys: '*:14 -:2',
    bass: `G2:6 D3:2? G2:8 | G2:6 A2:2? G2:8 | F#2:6 C#3:2? F#2:4 A2 | B2:6 F#2:2? B2:8 |
      E2:6 B2:2? E2:8 | E#2:6 C#3:2? E#2:8 | F#2:6 C#3:2? F#2:8 | F#2:4 C#3 A#2 F#2`,
  },
}

const a3: Section = {
  chords: `E3 A3 D4 F#4 | D3 G#3 C#4 F#4 | D3 A3 D4 F#4 | D3 B3 D4 F#4 |
    D3 B3 D4 F#4 | E3 B3 C#4 F#4 / E3 A#3 C#4 F#4 | D3 A3 C#4 F#4 | E3 B3 C#4 F#4`,
  parts: {
    ...DRUMS,
    lead: `-:4 F#4 B4 C#5 | E5:6 C#5:2 B4:4 G#4 | A4:12 -:4 | -:4 F#4 B4 D5 |
      F#5:6 D5:2 B4:8 | C#5:6 B4:2 A#4:8 | B4:12 -:4 | -:16`,
    bells: '-:16 | -:16 | -:10 A5:2 D6 F#6? | -:16 | -:16 | -:16 | -:16 | -:4 C#6 B5 F#5?',
    keys: '*:6 *:8? -:2 | -:6 *:8 -:2',
    bass: `B2:6 B2:2? F#2:4 - | E2:6 B2:2? E2:4 F#2 | A2:12 D3:4? | G#2:12 D3:4? |
      G2:12 D3:4? | F#2:6 C#3:2? F#2:4 C#3 | B2:6 F#2:2? B2:8 | F#2:6 C#3:2? F#2:8`,
  },
}

export const tableTrack: Track = {
  id: 'table',
  tempo: 92,
  stepsPerBar: 16,
  swing: 0.2,
  parts: [
    { id: 'lead', volume: -11, instrument: 'vibes' },
    { id: 'bells', volume: -17, instrument: 'bells' },
    { id: 'keys', volume: -14, instrument: 'keys' },
    { id: 'bass', volume: -9, instrument: 'bass' },
    { id: 'kick', volume: -14, instrument: 'kick' },
    { id: 'brush', volume: -20, instrument: 'brush' },
    { id: 'ride', volume: -26, instrument: 'tick' },
  ],
  form: [
    { section: a, drop: ['ride', 'bells'] },
    { section: a2 },
    { section: b, drop: ['kick'] },
    { section: a3 },
    { section: aBells, drop: ['lead', 'kick'] },
    { section: a2, drop: ['bells'] },
    { section: b, drop: ['ride', 'brush'] },
    { section: a3, drop: ['ride'] },
  ],
}
