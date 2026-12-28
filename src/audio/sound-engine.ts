import { createHallEcho } from '@/audio/hall-echo'
import { musicPlayer } from '@/audio/music/music-player'
import { renderLayers, renderSound, type BuildSamples } from '@/audio/render-sound'
import { soundPresets, type SoundId } from '@/audio/sound-presets'
import type { SoundPreset } from '@/audio/sound-types'
import { getVoicesToEnd, isRepeat, type VoiceInfo } from '@/audio/voice-limits'

export type VolumeChannel = 'master' | 'effects' | 'music'

export interface PlayOptions {
  /** A playback rate. 2 is an octave higher, and half as long. */
  pitch?: number
  volume?: number
  /** In seconds. For sounds that belong to a later moment of an animation. */
  delay?: number
}

interface Output {
  context: AudioContext
  buildSamples: BuildSamples
  sampleRate: number
  master: GainNode
  effects: GainNode
  hall: ConvolverNode
}

interface Voice extends VoiceInfo {
  source: AudioBufferSourceNode
  gain: GainNode
}

/** Long enough to end a sound without a click. In seconds. */
const FADE_OUT = 0.008
const VOLUME_RAMP = 0.03
/** A sound that waits for the audio system is dropped after this time. */
const MAX_WAIT_MS = 500
/** Rendering a layer takes less than this on most devices. */
const IDLE_MS = 6

/** Browsers count these as actions of the user, which may start audio. */
const GESTURES = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'] as const

const volumes: Record<VolumeChannel, number> = { master: 1, effects: 1, music: 1 }
const buffers = new WeakMap<SoundPreset, AudioBuffer>()
/** The sounds that play now, in the order in which they started. */
let voices: Voice[] = []
let waiting: { preset: SoundPreset; options: PlayOptions; at: number } | null = null

let isStarted = false
let output: Output | null = null
let loading: Promise<void> | null = null
let markReady: (output: Output) => void
const ready = new Promise<Output>((resolve) => (markReady = resolve))

/** Loudness is not linear to the ear, so half of a slider is a quarter of the gain. */
const getGain = (volume: number) => volume ** 2

function ramp({ context }: Output, param: AudioParam, value: number, duration: number) {
  const now = context.currentTime
  param.cancelScheduledValues(now)
  param.setValueAtTime(param.value, now)
  param.linearRampToValueAtTime(value, now + duration)
}

async function load() {
  // Importing ZzFX creates the audio context, so this must wait for a gesture.
  const { ZZFX } = await import('zzfx')
  const context = ZZFX.audioContext

  // Only catches the peaks of many sounds at once.
  const limiter = new DynamicsCompressorNode(context, {
    threshold: -6,
    knee: 6,
    ratio: 12,
    attack: 0.003,
    release: 0.15,
  })
  const master = new GainNode(context, { gain: getGain(volumes.master) })
  const effects = new GainNode(context, { gain: getGain(volumes.effects) })
  const hall = new ConvolverNode(context, { buffer: createHallEcho(context) })
  hall.connect(effects).connect(master).connect(limiter).connect(context.destination)

  output = {
    context,
    buildSamples: (...parameters) => ZZFX.buildSamples(...parameters),
    sampleRate: ZZFX.sampleRate,
    master,
    effects,
    hall,
  }
  context.addEventListener('statechange', playWaiting)
  wake()
  playWaiting()
  markReady(output)
}

/** Loads the audio system, or resumes it after a call, a hidden tab, or a blocked start. */
function wake() {
  if (document.hidden) return
  if (!output) {
    // Tries again at the next gesture when loading fails.
    loading ??= load().catch(() => {
      loading = null
    })
  } else if (output.context.state !== 'running') {
    // The browser may refuse until the next gesture.
    output.context.resume().catch(() => undefined)
  }
}

function handleGesture() {
  // Some keys and the start of a touch do not count for every browser.
  if (navigator.userActivation?.hasBeenActive ?? true) wake()
}

function handleVisibility() {
  if (!document.hidden) {
    if (output) wake()
    return
  }
  stopAll()
  output?.context.suspend().catch(() => undefined)
}

function playWaiting() {
  if (!output || output.context.state !== 'running' || !waiting) return
  const { preset, options, at } = waiting
  waiting = null
  if (performance.now() - at < MAX_WAIT_MS) startVoice(output, preset, options)
}

function saveBuffer(
  { context, sampleRate }: Output,
  preset: SoundPreset,
  samples: Float32Array<ArrayBuffer>,
) {
  const buffer = context.createBuffer(1, samples.length, sampleRate)
  // A broken sample would silence the echo and the limiter for good.
  buffer.copyToChannel(
    samples.map((sample) => (Number.isFinite(sample) ? sample : 0)),
    0,
  )
  buffers.set(preset, buffer)
  return buffer
}

const getBuffer = (output: Output, preset: SoundPreset) =>
  buffers.get(preset) ??
  saveBuffer(output, preset, renderSound(preset, output.buildSamples, output.sampleRate))

function startVoice(
  output: Output,
  preset: SoundPreset,
  { pitch = 1, volume = 1, delay = 0 }: PlayOptions,
) {
  const info: VoiceInfo = { preset, pitch, startedAt: performance.now() + delay * 1000 }
  if (isRepeat(voices, info)) return
  getVoicesToEnd(voices, preset).forEach(endVoice)

  const { context, effects, hall } = output
  const change = preset.pitchVariation * (Math.random() * 2 - 1)
  const source = new AudioBufferSourceNode(context, {
    buffer: getBuffer(output, preset),
    playbackRate: pitch * (1 + change),
  })
  const gain = new GainNode(context, { gain: volume })
  source.connect(gain).connect(effects)
  if (preset.space > 0) gain.connect(new GainNode(context, { gain: preset.space })).connect(hall)

  const voice: Voice = { ...info, source, gain }
  voices.push(voice)
  source.onended = () => {
    voices = voices.filter((other) => other !== voice)
    gain.disconnect()
  }
  source.start(context.currentTime + delay)
}

function endVoice(voice: Voice) {
  voices = voices.filter((other) => other !== voice)
  if (!output) return
  ramp(output, voice.gain.gain, 0, FADE_OUT)
  voice.source.stop(output.context.currentTime + FADE_OUT)
}

/** Waits for a gesture of the player, which can also be the one that calls this. */
function start() {
  if (isStarted) return
  isStarted = true
  for (const type of GESTURES)
    window.addEventListener(type, handleGesture, { capture: true, passive: true })
  document.addEventListener('visibilitychange', handleVisibility)
  if (navigator.userActivation?.isActive) wake()
}

/** Plays a sound that is not one of the presets, such as an edited copy. */
function preview(preset: SoundPreset, options: PlayOptions = {}) {
  if (document.hidden) return
  if (output?.context.state === 'running') {
    startVoice(output, preset, options)
    return
  }
  // Only the first sound of the gesture that starts the audio waits for it.
  const now = performance.now()
  if (!waiting || now - waiting.at > MAX_WAIT_MS) waiting = { preset, options, at: now }
}

const play = (id: SoundId, options?: PlayOptions) => preview(soundPresets[id], options)

/** Renders each sound that is not cached yet, and pauses after each layer. */
function* renderAll(output: Output, presets: SoundPreset[]) {
  for (const preset of presets) {
    if (buffers.has(preset)) continue
    const samples = yield* renderLayers(preset, output.buildSamples, output.sampleRate)
    saveBuffer(output, preset, samples)
  }
}

/** Renders sounds while the browser is idle, so their first play does not have to. */
async function prerender(presets: SoundPreset[] = Object.values(soundPresets)) {
  const rendering = renderAll(await ready, presets)
  const renderNext = (deadline?: IdleDeadline) => {
    do {
      if (rendering.next().done) return
    } while (deadline && deadline.timeRemaining() > IDLE_MS)
    scheduleNext()
  }
  // Not every Safari has idle callbacks.
  const scheduleNext = () =>
    'requestIdleCallback' in window
      ? window.requestIdleCallback(renderNext)
      : setTimeout(renderNext, 16)
  scheduleNext()
}

/** From 0 to 1. */
function setVolume(channel: VolumeChannel, volume: number) {
  volumes[channel] = Math.min(1, Math.max(0, volume))
  if (output && channel !== 'music')
    ramp(output, output[channel].gain, getGain(volumes[channel]), VOLUME_RAMP)
  if (channel !== 'effects') musicPlayer.setVolume(getGain(volumes.master * volumes.music))
}

/** Fades out every effect. The music goes on. */
function stopAll() {
  waiting = null
  voices.forEach(endVoice)
}

export const soundEngine = {
  start,
  play,
  preview,
  prerender,
  setVolume,
  stopAll,
  /** Resolves after the first gesture, when sounds can be rendered. */
  ready: ready.then(() => undefined),
  getVoiceCount: () => voices.length,
  /** The rendered samples of a sound. Null until `ready`. */
  getSamples: (preset: SoundPreset) =>
    output && { samples: getBuffer(output, preset).getChannelData(0), rate: output.sampleRate },
}

// A new copy of this file would not know the audio context or the gestures of the old one, so sounds
// would stop. This is only for development, for example when `sound-presets.ts` is saved.
import.meta.hot?.accept(() => window.location.reload())
