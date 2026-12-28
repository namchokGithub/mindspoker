import type { Section, Track } from '../score'

const PULSE = '0:2! 0? 0 1? 0! 0? 1 0?'
const ARPEGGIO = '0:2! 2? 1? 3! 2? 1? 3! 2?'
const DRUMS = {
  drum: 'x:6! x:2? x:4 -:2 x?',
  tick: '-:2 x - x? - x - x?',
}

// B minor. The bass stays on B while the chords above it rise.
const a: Section = {
  chords: `F#3 B3 D4 F#4 | G3 B3 D4 G4 | A3 C#4 E4 A4 | F#3 B3 D4 F#4 |
    G3 B3 E4 G4 | G3 B3 D4 G4 | F#3 B3 C#4 E4 | F#3 A#3 C#4 E4`,
  parts: {
    ...DRUMS,
    lead: `F#4:6 B4:2 D5:4 C#5 | B4:12 -:4 | C#5:6 D5:2 E5:4 C#5 | D5 B4:8 -:4 |
      E5:6 F#5:2 G5:4 E5 | D5:8 B4:6 -:2 | B4:8 C#5 | A#4:10 -:6`,
    bells:
      '-:16 | -:10 D6:2 B5 G5? | -:16 | -:10 B5:2 D6 F#6? | -:16 | -:16 | -:16 | -:10 F#5:2 A#5 C#6?',
    arpeggio: ARPEGGIO,
    pad: '*:16',
    bass: {
      chords: 'B1 B2 | B1 B2 | B1 B2 | B1 B2 | E2 B2 | G2 D3 | F#2 C#3 | F#2 C#3',
      notes: PULSE,
    },
  },
}

const a2: Section = {
  chords: `F#3 B3 D4 F#4 | G3 B3 D4 G4 | A3 C#4 E4 A4 | F#3 A3 D4 F#4 |
    G3 B3 E4 G4 | G3 B3 C#4 E4 | F#3 A#3 C#4 E4 | F#3 B3 D4 F#4`,
  parts: {
    ...DRUMS,
    lead: `F#4:6 B4:2 D5:4 C#5 | B4:6 C#5:2 D5:6 -:2 | E5:6 D5:2 C#5:4 E5 | F#5:12 -:4 |
      G5:6 F#5:2 E5:4 D5 | C#5:6 D5:2 E5:4 C#5 | C#5:6 B4:2 A#4:8 | B4:12 -:4`,
    bells: '-:16 | -:16 | -:16 | -:10 A5:2 D6 F#6? | -:16 | -:16 | -:16 | -:10 F#5:2 B5 D6?',
    arpeggio: ARPEGGIO,
    pad: '*:16',
    bass: {
      chords: 'B1 B2 | B1 B2 | B1 B2 | D2 A2 | E2 B2 | C#2 G2 | F#2 C#3 | B1 B2',
      notes: PULSE,
    },
  },
}

/** The chords climb, up to a C major chord just before the dominant. */
const b: Section = {
  chords: `G3 B3 D4 G4 | A3 C#4 E4 A4 | A3 C#4 F#4 A4 | B3 D4 F#4 B4 |
    B3 E4 G4 B4 | C4 E4 G4 C5 | B3 C#4 E4 F#4 | A#3 C#4 E4 F#4`,
  parts: {
    drum: 'x:14 x:2?',
    tick: DRUMS.tick,
    lead: `B4:8 D5 | C#5:12 -:4 | A4:8 C#5 | B4:12 -:4 |
      E5:8 G5 | G5:6 E5:2 C5:8 | B4:8 E5 | C#5:8 A#4:6 -:2`,
    bells: '-:10 1^:2? 2^? 3^?',
    arpeggio: '0:4 2:2? 1? 3:4 2:2? 1?',
    pad: '*:16',
    bass: {
      chords: 'G2 D3 | A2 E3 | F#2 C#3 | B1 F#2 | E2 B2 | E2 G2 | F#2 C#3 | F#2 C#3',
      notes: '0:4! 0:2? 0 1:4 0:2? 0',
    },
  },
}

const a3: Section = {
  chords: `B3 D4 F#4 B4 | B3 D4 G4 B4 | A3 C#4 E4 A4 | A3 D4 F#4 A4 |
    G3 B3 D4 G4 | G3 B3 C#4 E4 | F#3 B3 C#4 E4 / F#3 A#3 C#4 E4 | F#3 B3 D4 F#4 / F#3 A#3 C#4 E4`,
  parts: {
    ...DRUMS,
    lead: `B4:6 D5:2 F#5:4 E5 | G5:8 D5:6 -:2 | E5:6 C#5:2 A4:4 C#5 | D5:12 -:4 |
      D5:4 G5:6 F#5:2 D5:4 | E5:6 D5:2 C#5:4 B4 | B4:8 A#4:4 C#5 | B4:8 -:8`,
    bells: '-:16 | -:16 | -:16 | -:10 F#5:2 A5 D6? | -:16 | -:16 | -:16 | -:16',
    arpeggio: ARPEGGIO,
    pad: '*:16',
    bass: {
      chords: 'B1 B2 | B1 B2 | B1 B2 | F#2 A2 | G2 D3 | C#2 G2 | F#2 C#3 | B1 B2 / F#2 C#3',
      notes: PULSE,
    },
  },
}

export const opponentTrack: Track = {
  id: 'opponent',
  tempo: 108,
  stepsPerBar: 16,
  parts: [
    { id: 'lead', volume: -12, instrument: 'horn' },
    { id: 'bells', volume: -17, instrument: 'bells' },
    { id: 'arpeggio', volume: -15, instrument: 'pluck' },
    { id: 'pad', volume: -18, instrument: 'pad' },
    { id: 'bass', volume: -11, instrument: 'bass' },
    { id: 'drum', volume: -13, instrument: 'kick' },
    { id: 'tick', volume: -25, instrument: 'tick' },
  ],
  form: [
    { section: a, drop: ['tick', 'bells'] },
    { section: a2 },
    { section: b },
    { section: a3 },
    { section: a, drop: ['lead', 'pad'] },
    { section: a2, drop: ['bells'] },
    { section: b, drop: ['drum', 'tick'] },
    { section: a3 },
  ],
}
