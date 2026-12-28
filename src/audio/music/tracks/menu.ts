import type { Section, Track } from '../score'

// D major, with the raised fourth of the lydian mode in every second bar.
const a: Section = {
  chords: `D3 A3 D4 F#4 A4 | D3 B3 E4 G#4 B4 | D3 B3 D4 F#4 A4 | C#3 A3 E4 F#4 A4 |
    D3 B3 D4 F#4 B4 | D3 A3 D4 F#4 A4 | E3 B3 D4 G4 B4 | E3 A3 D4 G4 A4 / E3 A3 C#4 G4 A4`,
  parts: {
    lead: `A4:4 E5:6 D5:2 F#5:4 | E5:10 -:2 B4:4 | D5:6 C#5:2 D5:4 F#5 | C#5:10 -:2 A4:4 |
      B4 F#5:6 E5:2 D5:4 | A5:6 F#5:2 D5:8 | E5:6 F#5:2 G5:4 E5 | D5:8 C#5:6 -:2`,
    bells: `-:16 | -:8 B5:2 E6 G#6:4? | -:16 | -:8 E6:2 C#6 A5:4? |
      -:16 | -:16 | -:16 | -:8 A5:2 C#6 E6:4?`,
    harp: '0:2! 1 2 3 4 3 2 1',
    pad: '1+2+3:16',
    bass: `D3:12 A2:4 | D3:12 B2:4 | B2:12 F#2:4 | F#2:12 C#3:4 |
      G2:12 D3:4 | F#2:12 A2:4 | E2:12 B2:4 | A2:12 -:4`,
  },
}

/** The bells begin the melody, and the lead completes it. */
const aBells: Section = {
  ...a,
  parts: {
    ...a.parts,
    lead: `-:16 | -:16 | -:16 | -:12 A4:4 |
      B4 F#5:6 E5:2 D5:4 | A5:6 F#5:2 D5:8 | E5:6 F#5:2 G5:4 E5 | D5:8 C#5:6 -:2`,
    bells: `A5:4 E6:6 D6:2 F#6:4 | E6:12 B5:4 | D6:6 C#6:2 D6:4 F#6 | C#6:16 |
      -:16 | -:16 | -:16 | -:8 A5:2 C#6 E6:4?`,
    harp: '0:4! 2:2 3 4:4 3:2 2',
  },
}

const a2: Section = {
  chords: `D3 A3 D4 F#4 A4 | D3 B3 E4 G#4 B4 | D3 B3 D4 F#4 A4 | C#3 A3 E4 F#4 A4 |
    D3 B3 D4 F#4 B4 | D3 A3 D4 F#4 A4 | E3 B3 D4 G4 B4 / E3 A3 C#4 G4 A4 | D3 A3 D4 F#4 A4`,
  parts: {
    lead: `A4:4 E5:6 D5:2 F#5:4 | G#5:6 F#5:2 E5:6 -:2 | F#5:4 D5:6 E5:2 F#5:4 | E5:6 D5:2 C#5:4 A4 |
      B4 F#5:6 E5:2 D5:4 | D5 A5:6 F#5:2 E5:4 | G5:6 F#5:2 E5:4 C#5 | D5:10 -:6`,
    bells: `-:16 | -:16 | -:16 | -:8 E6:2 C#6 A5:4? | -:16 | -:16 | -:16 | -:6 F#5:2 A5 D6 F#6:4?`,
    harp: '0:2! 2 1 3 2 4 3 2',
    pad: '1+2+3:16',
    bass: `D3:12 A2:4 | D3:12 B2:4 | B2:12 F#2:4 | F#2:12 C#3:4 |
      G2:12 D3:4 | F#2:12 A2:4 | E2:8 A2 | D2:12 -:4`,
  },
}

const b: Section = {
  chords: `D3 B3 D4 F#4 B4 | E3 A3 C#4 E4 A4 | C#3 A3 E4 F#4 A4 | D3 B3 D4 F#4 A4 |
    E3 B3 D4 G4 B4 | E3 A#3 C#4 F#4 A#4 | D3 B3 D4 F#4 B4 / E3 B3 D4 G#4 B4 |
    E3 A3 D4 G4 A4 / E3 A3 C#4 G4 A4`,
  parts: {
    lead: `B4:6 C#5:2 D5:8 | E5:6 D5:2 C#5:6 -:2 | A4:6 B4:2 C#5:8 | D5:6 C#5:2 B4:6 -:2 |
      G4:4 B4 E5:6 F#5:2 | E5:6 D5:2 C#5:4 A#4 | B4:6 D5:2 F#5:6 E5:2 | E5:6 D5:2 C#5:6 -:2`,
    bells: `-:12 F#5:2? A5 | C#6:8 -:8 | -:12 E6:2? C#6 | B5:8 -:8 |
      -:16 | -:8 F#5:2 A#5 C#6:4? | -:16 | -:16`,
    harp: '0:2! 2 3 2 4 2 3 2',
    pad: '1+2+3:16',
    bass: `G2:12 D3:4 | G2:12 A2:4 | F#2:12 C#3:4 | B2:12 F#2:4 |
      E2:12 B2:4 | F#2:12 C#3:4 | B2:8 E2 | A2:12 C#3:4`,
  },
}

/** The highest point of the melody, then a minor chord on G before the last cadence. */
const a3: Section = {
  chords: `D3 A3 D4 F#4 A4 | D3 B3 E4 G#4 B4 | D3 B3 D4 F#4 A4 | C#3 A3 E4 F#4 A4 |
    D3 B3 D4 F#4 B4 | D3 Bb3 D4 E4 Bb4 | D3 A3 D4 F#4 A4 / E3 A3 C#4 G4 A4 |
    D3 A3 D4 F#4 A4 / E3 A3 D4 G4 B4`,
  parts: {
    lead: `A4:4 E5:6 D5:2 F#5:4 | G#5:6 F#5:2 E5:4 B4 | D5 F#5:6 E5:2 D5:4 | C#5:6 D5:2 E5:4 A5 |
      B5:8 A5:4 F#5 | G5:6 E5:2 D5:8 | D5:4 F#5 E5 C#5 | D5:8 -:8`,
    bells: `-:16 | -:8 B5:2 E6 G#6:4? | -:16 | -:16 |
      -:12 D6:2? F#6 | G6:6 E6:2 D6:8 | -:16 | -:4 F#5:2 A5 D6:4? -:4`,
    harp: '0:2! 1 2 3 4:1 3 2 3 4 3 2 1',
    pad: '1+2+3:16',
    bass: `D3:12 A2:4 | D3:12 B2:4 | B2:12 F#2:4 | F#2:12 C#3:4 |
      G2:12 D3:4 | G2:12 D3:4 | A2:8 A2 | D2 A2`,
  },
}

export const menuTrack: Track = {
  id: 'menu',
  tempo: 84,
  stepsPerBar: 16,
  parts: [
    { id: 'lead', volume: -12, instrument: 'lead' },
    { id: 'bells', volume: -16, instrument: 'bells' },
    { id: 'harp', volume: -15, instrument: 'harp' },
    { id: 'pad', volume: -18, instrument: 'pad' },
    { id: 'bass', volume: -11, instrument: 'bass' },
  ],
  form: [
    { section: a, drop: ['bells'] },
    { section: a2 },
    { section: b },
    { section: a3 },
    { section: aBells, drop: ['pad'] },
    { section: a2, drop: ['bells'] },
    { section: b, drop: ['bass'] },
    { section: a3 },
  ],
}
