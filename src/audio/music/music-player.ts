import type { MusicEngine, TrackMix } from './music-engine'
import type { MusicPlayer, MusicTrackId } from './music-types'
import type { Track } from './score'
import { menuTrack } from './tracks/menu'
import { opponentTrack } from './tracks/opponent'
import { shopTrack } from './tracks/shop'
import { tableTrack } from './tracks/table'

const tracks: Record<MusicTrackId, Track> = {
  menu: menuTrack,
  table: tableTrack,
  opponent: opponentTrack,
  shop: shopTrack,
}

const createMix = ({ tempo, parts }: Track): TrackMix => ({
  tempo,
  volumes: Object.fromEntries(parts.map(({ id, volume }) => [id, volume])),
})

const mixes: Record<MusicTrackId, TrackMix> = {
  menu: createMix(menuTrack),
  table: createMix(tableTrack),
  opponent: createMix(opponentTrack),
  shop: createMix(shopTrack),
}

let volume = 1
/** The last request. It can change while Tone.js loads. */
let wanted: MusicTrackId | null = null
let context: AudioContext | undefined
let loading: Promise<MusicEngine> | undefined
let engine: MusicEngine | undefined

/** Browsers can refuse this until the next gesture, which tries again. */
function resume() {
  if (wanted && !document.hidden && context && context.state !== 'running')
    context.resume().catch(() => undefined)
}

function suspend() {
  context?.suspend().catch(() => undefined)
}

/** Made in the call of `play`, because some browsers only allow sound that starts in a gesture. */
function createContext() {
  // iOS also stops a context by itself, for example during a call, so any gesture can resume it.
  for (const gesture of ['pointerup', 'touchend', 'keydown'])
    window.addEventListener(gesture, resume, { capture: true, passive: true })
  document.addEventListener('visibilitychange', () => (document.hidden ? suspend() : resume()))
  return new AudioContext({ latencyHint: 'playback' })
}

async function load(audioContext: AudioContext) {
  // The switch of Tone.js for its message in the console.
  Object.assign(window, { TONE_SILENCE_LOGGING: true })
  const { createMusicEngine, createToneContext } = await import('./music-engine')
  engine = createMusicEngine(createToneContext(audioContext), volume)
  return engine
}

export const musicPlayer: MusicPlayer = {
  tracks: Object.values(tracks),

  async play(id) {
    wanted = id
    context ??= createContext()
    resume()
    loading ??= load(context).catch((error: unknown) => {
      // The next call tries again, for example when the connection is back.
      loading = undefined
      throw error
    })
    const loaded = await loading
    if (wanted === id) loaded.play(tracks[id], mixes[id])
  },

  stop() {
    wanted = null
    engine?.stop(() => {
      if (!wanted) suspend()
    })
  },

  setVolume(value) {
    volume = value
    engine?.setVolume(value)
  },

  setTempo(id, tempo) {
    if (engine) engine.setTempo(id, mixes[id], tempo)
    else mixes[id].tempo = tempo
  },

  setPartVolume(id, partId, decibels) {
    mixes[id].volumes[partId] = decibels
    engine?.updatePartVolume(id, partId)
  },
}
