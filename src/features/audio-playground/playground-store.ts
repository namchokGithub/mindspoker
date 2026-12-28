import * as z from 'zod/mini'
import { create } from 'zustand'

import { musicPlayer } from '@/audio/music/music-player'
import type { MusicTrackId, MusicTrackInfo } from '@/audio/music/music-types'
import type { VolumeChannel } from '@/audio/sound-engine'
import { soundPresets, type SoundId } from '@/audio/sound-presets'
import type { SoundPreset } from '@/audio/sound-types'
import { formatPreset, formatTrack } from '@/features/audio-playground/format-preset'

const STORAGE_KEY = 'mindspoker-audio-playground'

const share = z.number().check(z.minimum(0), z.maximum(1))
/** Longer sounds could use up the memory. */
const time = z.optional(z.number().check(z.minimum(0), z.maximum(10)))
const setting = z.optional(z.number())

const layerSchema = z.object({
  at: time,
  frequency: z.number(),
  volume: z.optional(z.number().check(z.minimum(0), z.maximum(4))),
  attack: time,
  sustain: time,
  release: time,
  decay: time,
  delay: time,
  repeatTime: time,
  pitchJumpTime: time,
  shape: z.optional(z.int().check(z.minimum(0), z.maximum(5))),
  shapeCurve: setting,
  slide: setting,
  deltaSlide: setting,
  pitchJump: setting,
  noise: setting,
  modulation: setting,
  bitCrush: setting,
  sustainVolume: setting,
  tremolo: setting,
  filter: setting,
})

const presetSchema = z.object({
  group: z.enum(['ui', 'cards', 'score', 'effects', 'tiers', 'results']),
  volume: z.number().check(z.minimum(0), z.maximum(4)),
  pitchVariation: share,
  voices: z.int().check(z.minimum(1), z.maximum(24)),
  space: share,
  layers: z.array(layerSchema).check(z.minLength(1), z.maxLength(100)),
})

const trackSchema = z.object({
  tempo: z.number().check(z.minimum(20), z.maximum(300)),
  parts: z.array(z.object({ id: z.string(), volume: z.number() })),
})

const volumesSchema = z.object({ master: share, effects: share, music: share })

const saveSchema = z.object({
  volumes: z.optional(z.unknown()),
  isAutoPlay: z.optional(z.unknown()),
  sounds: z.record(z.string(), z.unknown()),
  tracks: z.record(z.string(), z.unknown()),
})

interface PlaygroundState {
  volumes: Record<VolumeChannel, number>
  /** Plays a sound again after each change. */
  isAutoPlay: boolean
  /** Only the sounds that differ from `sound-presets.ts`. */
  sounds: Partial<Record<SoundId, SoundPreset>>
  /** Only the tracks that differ from the music player. */
  tracks: Partial<Record<MusicTrackId, MusicTrackInfo>>
}

const defaults: PlaygroundState = {
  volumes: { master: 0.8, effects: 1, music: 1 },
  isAutoPlay: true,
  sounds: {},
  tracks: {},
}

/** Without the notes, which are not needed here and must not be saved. */
const originalTracks = musicPlayer.tracks.map(({ id, tempo, parts }): MusicTrackInfo => ({
  id,
  tempo,
  parts: parts.map((part) => ({ id: part.id, volume: part.volume })),
}))
export const trackIds = originalTracks.map(({ id }) => id)
const getOriginalTrack = (id: MusicTrackId) => originalTracks.find((track) => track.id === id)!

const isSoundId = (id: string): id is SoundId => id in soundPresets

const isEdited = (id: SoundId, preset: SoundPreset) =>
  formatPreset(id, preset) !== formatPreset(id, soundPresets[id])

/**
 * Drops each part of the saved data that is damaged or no longer exists, and each sound that
 * `sound-presets.ts` has in the same form by now.
 */
function restore(): PlaygroundState {
  let save
  try {
    save = saveSchema.safeParse(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')).data
  } catch {
    // Not JSON, or storage is blocked.
  }
  if (!save) return defaults

  const sounds: PlaygroundState['sounds'] = {}
  for (const [id, value] of Object.entries(save.sounds)) {
    const preset = presetSchema.safeParse(value).data
    if (preset && isSoundId(id) && isEdited(id, preset)) sounds[id] = preset
  }
  const tracks: PlaygroundState['tracks'] = {}
  for (const original of originalTracks) {
    const saved = trackSchema.safeParse(save.tracks[original.id]).data
    if (!saved) continue
    const parts = original.parts.map((part) => saved.parts.find(({ id }) => id === part.id) ?? part)
    tracks[original.id] = { id: original.id, tempo: saved.tempo, parts }
  }
  return {
    volumes: volumesSchema.safeParse(save.volumes).data ?? defaults.volumes,
    isAutoPlay: typeof save.isAutoPlay === 'boolean' ? save.isAutoPlay : defaults.isAutoPlay,
    sounds,
    tracks,
  }
}

export const usePlaygroundStore = create<PlaygroundState>()(restore)

usePlaygroundStore.subscribe((state) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (error) {
    console.warn('Could not save the playground', error)
  }
})

/** The edited sound, or the original one. */
export const getPreset = (id: SoundId): SoundPreset =>
  usePlaygroundStore.getState().sounds[id] ?? soundPresets[id]

export const usePreset = (id: SoundId): SoundPreset =>
  usePlaygroundStore((state) => state.sounds[id]) ?? soundPresets[id]

/** A sound that is the same as the original one again is not an edit. */
export function editSound(id: SoundId, preset: SoundPreset) {
  const sounds = { ...usePlaygroundStore.getState().sounds, [id]: preset }
  if (!isEdited(id, preset)) delete sounds[id]
  usePlaygroundStore.setState({ sounds })
}

export const useTrack = (id: MusicTrackId): MusicTrackInfo =>
  usePlaygroundStore((state) => state.tracks[id]) ?? getOriginalTrack(id)

function applyTrack({ id, tempo, parts }: MusicTrackInfo) {
  musicPlayer.setTempo(id, tempo)
  for (const part of parts) musicPlayer.setPartVolume(id, part.id, part.volume)
}

export function editTrack(track: MusicTrackInfo) {
  applyTrack(track)
  const tracks = { ...usePlaygroundStore.getState().tracks, [track.id]: track }
  if (formatTrack(track) === formatTrack(getOriginalTrack(track.id))) delete tracks[track.id]
  usePlaygroundStore.setState({ tracks })
}

export const resetTrack = (id: MusicTrackId) => editTrack(getOriginalTrack(id))

/** Gives the restored changes to the music player. */
export const applySavedTracks = () =>
  Object.values(usePlaygroundStore.getState().tracks).forEach(applyTrack)
