import type { Section, Track } from '../score'

const WALTZ = '-:4 * *?'

// G major, in three. The minor chord on C in bar 4 is the joke of the shopkeeper.
const a: Section = {
  chords: `B3 D4 G4 | D4 G4 B4 | E4 G4 C5 | Eb4 G4 A4 | D4 G4 B4 | E4 G4 B4 | C4 E4 G4 | C4 D4 F#4`,
  parts: {
    lead: `D5:4 G5:2 F#5 G5:4 | B5 G5 D5 | E5 G5:2 F#5 E5:4 | Eb5:8 -:4 |
      D5 B4:2 C5 D5:4 | G5 E5 B4 | C5 B4:2 C5 E5:4 | F#5:8 -:4`,
    bells: '-:12 | -:12 | -:12 | -:8 C6:2 G5? | -:12 | -:12 | -:12 | -:8 A5:2 C6?',
    pizzicato: WALTZ,
    bass: `G2:8 -:4 | B2:8 -:4 | C3:8 G2:4 | C3:8 Eb3:4 | D3:8 -:4 | E3:8 D3:4 | A2:8 E3:4 | D3 A2 F#2`,
    shaker: '-:4 x x:2? x?',
  },
}

const aBells: Section = {
  ...a,
  parts: {
    ...a.parts,
    lead: `-:12 | -:12 | -:12 | -:12 | D5:4 B4:2 C5 D5:4 | G5 E5 B4 | C5 B4:2 C5 E5:4 | F#5:8 -:4`,
    bells: `D5:4 G5:2 F#5 G5:4 | B5 G5 D5 | E5 G5:2 F#5 E5:4 | Eb5:8 C6:2 G5? |
      -:12 | -:12 | -:12 | -:8 A5:2 C6?`,
  },
}

const a2: Section = {
  chords: `B3 D4 G4 | D4 G4 B4 | E4 G4 C5 | E4 G4 Bb4 | D4 G4 B4 | D4 E4 G#4 |
    C4 E4 G4 / C4 D4 F#4 / C4 D4 F#4 | B3 D4 G4`,
  parts: {
    lead: `D5:4 G5:2 F#5 G5:4 | B5 G5 D5 | E5 F#5:2 G5 C6:4 | Bb5 G5 E5 |
      D5 G5 B5 | B5 G#5 E5 | E5 F#5 A5 | G5:8 -:4`,
    bells: '-:12 | -:12 | -:12 | -:12 | -:12 | -:12 | -:12 | -:4 B5:2 D6 G6:4?',
    pizzicato: '-:4 *:2 *? *:4',
    bass: `G2:8 D3:4 | B2:8 G2:4 | C3:8 G2:4 | C#3:8 G2:4 | D3:8 B2:4 | E3:8 B2:4 | A2:4 D3:8 | G2 -:4`,
    shaker: '-:4 x x:2? x?',
  },
}

const b: Section = {
  chords: `B3 E4 G4 | B3 D4 F#4 | C4 E4 G4 | B3 D4 G4 | C4 E4 G4 | C#4 E4 G4 | C4 D4 G4 | C4 D4 F#4`,
  parts: {
    lead: `E5:6 F#5:2 G5:4 | F#5 D5 B4 | C5:6 D5:2 E5:4 | D5:8 -:4 |
      C5 E5 A5 | G5 E5 C#5 | D5 G5 A5 | F#5:8 -:4`,
    bells: '-:12 | -:12 | -:12 | -:6 G5:2 B5 D6? | -:12 | -:12 | -:12 | -:8 A5:2 D6?',
    pizzicato: '0:2 1? 2 1? 2 1?',
    pad: '*:12',
    bass: `E2:8 B2:4 | B2:8 F#2:4 | C3:8 G2:4 | B2:8 G2:4 | A2:8 E3:4 | A2:8 E3:4 | D3:8 A2:4 | D3 A2 F#2`,
  },
}

const a3: Section = {
  chords: `B3 D4 G4 | D4 G4 B4 | E4 G4 C5 | Eb4 G4 A4 | D4 G4 B4 | E4 G4 B4 |
    C4 E4 G4 / C4 D4 F#4 / C4 D4 F#4 | B3 D4 G4`,
  parts: {
    lead: `D5:4 G5:2 F#5 G5:4 | B5 A5:2 G5 D5:4 | E5 G5:2 F#5 E5:4 | Eb5 G5 A5 |
      B5:6 A5:2 G5:4 | E5 F#5:2 G5 E5:4 | E5 D5 F#5 | G5:6 -`,
    bells: '-:12 | -:12 | -:12 | -:12 | -:12 | -:12 | -:12 | -:6 B5:2 D6 G6?',
    pizzicato: WALTZ,
    pad: '*:12',
    bass: `G2:8 -:4 | B2:8 -:4 | C3:8 G2:4 | C3:8 Eb3:4 | D3:8 -:4 | E3:8 D3:4 | A2:4 D3:8 | G2 D3:4`,
    shaker: '-:4 x x:2? x?',
  },
}

export const shopTrack: Track = {
  id: 'shop',
  tempo: 100,
  stepsPerBar: 12,
  swing: 0.12,
  parts: [
    { id: 'lead', volume: -11, instrument: 'ocarina' },
    { id: 'bells', volume: -15, instrument: 'bells' },
    { id: 'pizzicato', volume: -13, instrument: 'pluck' },
    { id: 'pad', volume: -18, instrument: 'pad' },
    { id: 'bass', volume: -10, instrument: 'bass' },
    { id: 'shaker', volume: -25, instrument: 'tick' },
  ],
  form: [
    { section: a, drop: ['shaker'] },
    { section: a2 },
    { section: b },
    { section: a3, drop: ['pad'] },
    { section: aBells },
    { section: a2, drop: ['bells'] },
    { section: b, drop: ['pizzicato'] },
    { section: a3 },
  ],
}
