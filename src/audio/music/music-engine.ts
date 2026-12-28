import { createInstrument, type Outputs } from './instruments'
import type { MusicTrackId } from './music-types'
import { readTrack, type Track } from './score'
import { Context, Convolver, Delay, Gain, Limiter, setContext, ToneAudioBuffer } from './tone'

/** What the player can adjust. It is shared with the engine, so a track starts with it. */
export interface TrackMix {
  tempo: number
  volumes: Record<string, number>
}

/** Notes are scheduled this many seconds ahead, so a page that is busy for a moment keeps the beat. */
const LOOK_AHEAD = 0.4
const FIRST_FADE_IN = 0.4
const CROSSFADE = 1.2
const FADE_OUT = 0.8
/** For a track that still fades out when another change comes. */
const QUICK_FADE = 0.05
const REVERB_SECONDS = 2.2

const toHertz = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

/** Noise that fades and grows darker, as the echo of a hall does. */
function createHall(context: Context) {
  const length = Math.round(REVERB_SECONDS * context.sampleRate)
  const buffer = context.createBuffer(2, length, context.sampleRate)
  for (let channel = 0; channel < 2; channel++) {
    const samples = buffer.getChannelData(channel)
    let smooth = 0
    for (let index = 0; index < length; index++) {
      const progress = index / length
      const brightness = 0.35 * (1 - progress) ** 2 + 0.03
      smooth += (Math.random() * 2 - 1 - smooth) * brightness
      // Down by 60 dB at the end, with a short rise instead of a click at the start.
      samples[index] = smooth * 10 ** (-3 * progress) * Math.min(1, index / 400)
    }
  }
  return buffer
}

function startTrack(track: Track, mix: TrackMix, context: Context, master: Gain, hall: Convolver) {
  const secondsPerStep = () => 60 / mix.tempo / 4
  const echoSeconds = () => Math.min(3 * secondsPerStep(), 1)

  const dry = new Gain(0).connect(master)
  const reverb = new Gain(0).connect(hall)
  const delay = new Delay(echoSeconds(), 1).connect(dry)
  const feedback = new Gain(0.3).connect(delay)
  delay.connect(feedback)
  const outputs: Outputs = { dry, reverb, delay }
  const instruments = new Map(
    track.parts.map(({ id, instrument }) => [
      id,
      createInstrument(instrument, mix.volumes[id], outputs),
    ]),
  )

  const { events, length } = readTrack(track)
  let next = 0
  let anchorStep = 0
  let anchorTime = context.now() + 0.05
  let end: { time: number; callback: () => void } | undefined
  const timeOf = (step: number) => anchorTime + (step - anchorStep) * secondsPerStep()

  const schedule = () => {
    // Not in a timeout of the context. Tone.js would then keep a PolySynth whose own timeout is due
    // in the same tick.
    if (end && context.immediate() >= end.time) return remove()

    // After a pause longer than the look ahead, go on from here instead of playing all at once.
    const late = context.immediate() - timeOf(events[next].step)
    if (late > 0) anchorTime += late + 0.02

    for (let time; (time = timeOf(events[next].step)) < context.now();) {
      const { part, steps, notes, velocity } = events[next]
      const duration = steps * secondsPerStep() * 0.96
      instruments.get(part)?.play(notes.map(toHertz), duration, time, velocity)
      next++
      if (next === events.length) {
        next = 0
        anchorStep -= length
      }
    }
  }
  context.on('tick', schedule)

  const fade = (gain: number, seconds: number) =>
    [dry, reverb].forEach((node) => node.gain.linearRampTo(gain, seconds, context.immediate()))

  function remove() {
    context.off('tick', schedule)
    ;[...instruments.values(), dry, reverb, delay, feedback].forEach((node) => node.dispose())
    end?.callback()
  }

  return {
    id: track.id,
    fadeIn: (seconds: number) => fade(1, seconds),
    /** Frees all nodes after the fade. */
    fadeOut(seconds: number, callback: () => void) {
      end = { time: context.immediate() + seconds + 0.05, callback }
      // The clock of a stopped context does not reach the end of a fade.
      if (context.state === 'running') fade(0, seconds)
      else remove()
    },
    setTempo(tempo: number) {
      // Notes up to this moment are already scheduled at the old tempo.
      const time = Math.max(context.now(), anchorTime)
      anchorStep += (time - anchorTime) / secondsPerStep()
      anchorTime = time
      mix.tempo = tempo
      delay.delayTime.linearRampTo(echoSeconds(), 0.1, context.immediate())
    },
    updateVolume(part: string) {
      instruments.get(part)?.volume.volume.rampTo(mix.volumes[part], 0.05, context.immediate())
    },
  }
}

type PlayingTrack = ReturnType<typeof startTrack>

export const createToneContext = (context: AudioContext) =>
  new Context({ context, lookAhead: LOOK_AHEAD, updateInterval: 0.08 })

/** Takes the context of Tone.js, so a track can also be rendered without playing it. */
export function createMusicEngine(context: Context, volume: number) {
  setContext(context)
  const limiter = new Limiter(-8).connect(context.rawContext.destination)
  const master = new Gain(volume).connect(limiter)
  const hall = new Convolver().connect(master)
  hall.buffer = new ToneAudioBuffer(createHall(context))

  let playing: PlayingTrack | undefined
  const ending = new Set<PlayingTrack>()
  let rest: number | undefined

  function end(track: PlayingTrack, seconds: number) {
    ending.forEach((other) => other.fadeOut(QUICK_FADE, () => ending.delete(other)))
    ending.add(track)
    track.fadeOut(seconds, () => ending.delete(track))
  }

  return {
    play(track: Track, mix: TrackMix) {
      if (playing?.id === track.id) return
      if (rest !== undefined) context.clearTimeout(rest)
      const previous = playing
      playing = startTrack(track, mix, context, master, hall)
      playing.fadeIn(previous ? CROSSFADE : FIRST_FADE_IN)
      if (previous) end(previous, CROSSFADE)
    },
    /** Calls `onSilent` when the reverb has also ended, unless another track starts before. */
    stop(onSilent: () => void) {
      if (!playing) return
      end(playing, FADE_OUT)
      playing = undefined
      rest = context.setTimeout(onSilent, FADE_OUT + REVERB_SECONDS)
    },
    setVolume: (value: number) => void master.gain.linearRampTo(value, 0.05, context.immediate()),
    /** Changes the tempo from the notes that are not scheduled yet. */
    setTempo(id: MusicTrackId, mix: TrackMix, tempo: number) {
      if (playing?.id === id) playing.setTempo(tempo)
      else mix.tempo = tempo
    },
    updatePartVolume(id: MusicTrackId, part: string) {
      if (playing?.id === id) playing.updateVolume(part)
    },
  }
}

export type MusicEngine = ReturnType<typeof createMusicEngine>
