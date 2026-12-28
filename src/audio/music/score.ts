import type { InstrumentId } from './instruments'
import type { MusicTrackInfo } from './music-types'

/**
 * Bars are separated by `|`. A token is `pitch:length`, in sixteenth steps, and a length holds until
 * the next one. `+` joins pitches, `!` is an accent, and `?` is soft. A pitch is one of these:
 *
 * - A note, such as `F#5`, or `-` for a rest
 * - `x`, a hit of an instrument without a pitch
 * - `0` to `4`, a note of the current chord, `0^` for the same an octave higher, or `*` for the chord
 *
 * A part with fewer bars than the chords repeats.
 */
type Notation = string

export interface Section {
  /** The notes of the chord in each bar. `/` divides a bar evenly between chords. */
  chords: Notation
  /** By part id. A part can have its own chords, and a missing part rests. */
  parts: Record<string, Notation | { chords: Notation; notes: Notation }>
}

export interface Track extends MusicTrackInfo {
  parts: { id: string; volume: number; instrument: InstrumentId }[]
  stepsPerBar: number
  /** How late the second half of each beat is, as a share of half a beat. */
  swing?: number
  form: { section: Section; drop?: string[] }[]
}

export interface NoteEvent {
  part: string
  /** From the start of the track, in sixteenth steps. */
  step: number
  steps: number
  /** MIDI note numbers. Empty for a hit without a pitch. */
  notes: number[]
  velocity: number
}

const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const VELOCITIES: Record<string, number> = { '!': 1, '': 0.8, '?': 0.55 }

const split = (text: string, separator: string | RegExp) => text.trim().split(separator)

export function toMidi(name: string): number {
  const match = /^([A-G])([#b]?)(\d)$/.exec(name)
  if (!match) throw new Error(`Unknown note: ${name}`)
  const [, letter, accidental, octave] = match
  const shift = accidental === '#' ? 1 : accidental === 'b' ? -1 : 0
  return 12 * (Number(octave) + 1) + SEMITONES[letter] + shift
}

function toNotes(pitch: string, chord: number[]): number[] {
  if (pitch === 'x') return []
  if (pitch === '*') return chord
  return pitch.split('+').map((name) => {
    if (!/^\d/.test(name)) return toMidi(name)
    const note = chord[Number(name[0])]
    if (note === undefined) throw new Error(`The chord has no note ${name}`)
    return note + (name.endsWith('^') ? 12 : 0)
  })
}

function readPart(part: string, chords: string, notes: string, stepsPerBar: number): NoteEvent[] {
  const chordBars = split(chords, '|').map((bar) =>
    split(bar, '/').map((chord) => split(chord, /\s+/).map(toMidi)),
  )
  const bars = split(notes, '|')
  if (chordBars.length % bars.length)
    throw new Error(`${part}: ${bars.length} bars do not fit into ${chordBars.length}`)

  let length = 0
  return chordBars.flatMap((bar, barIndex) => {
    const chordSteps = stepsPerBar / bar.length
    const events: NoteEvent[] = []
    let step = 0
    for (const token of split(bars[barIndex % bars.length], /\s+/)) {
      const match = /^([^:!?]+)(?::(\d+))?([!?]?)$/.exec(token)
      if (!match) throw new Error(`${part}: unknown token ${token}`)
      const [, pitch, newLength, mark] = match
      if (newLength) length = Number(newLength)
      const end = step + length
      // A note of the chord follows the chord when it changes.
      const followsChord = /^[\d*]/.test(pitch)
      while (pitch !== '-' && step < end) {
        const chordIndex = Math.floor(step / chordSteps)
        const next = followsChord ? Math.min(end, (chordIndex + 1) * chordSteps) : end
        events.push({
          part,
          step: barIndex * stepsPerBar + step,
          steps: next - step,
          notes: toNotes(pitch, bar[chordIndex] ?? []),
          velocity: VELOCITIES[mark],
        })
        step = next
      }
      step = end
    }
    if (step !== stepsPerBar)
      throw new Error(`${part}: bar ${barIndex + 1} has ${step} steps, not ${stepsPerBar}`)
    return events
  })
}

/** All notes of a track in the order of time, and the step at which it starts again. */
export function readTrack({ form, stepsPerBar, swing = 0 }: Track) {
  const swung = (step: number) => {
    const beat = Math.floor(step / 4) * 4
    const inBeat = step - beat
    return beat + (inBeat < 2 ? inBeat * (1 + swing) : 4 - (4 - inBeat) * (1 - swing))
  }

  let length = 0
  const events = form.flatMap(({ section, drop = [] }) => {
    const start = length
    length += split(section.chords, '|').length * stepsPerBar
    return Object.entries(section.parts)
      .filter(([part]) => !drop.includes(part))
      .flatMap(([part, score]) =>
        typeof score === 'string'
          ? readPart(part, section.chords, score, stepsPerBar)
          : readPart(part, score.chords, score.notes, stepsPerBar),
      )
      .map((event) => {
        const step = swung(start + event.step)
        return { ...event, step, steps: swung(start + event.step + event.steps) - step }
      })
  })
  return { events: events.sort((a, b) => a.step - b.step), length }
}
