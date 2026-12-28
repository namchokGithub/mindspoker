import type { SoundPreset } from '@/audio/sound-types'

/** How many sounds can play at once. */
export const MAX_VOICES = 24

/** The same sound twice within this time is one event, such as eight cards that move together. */
const REPEAT_MS = 15

export interface VoiceInfo {
  preset: SoundPreset
  pitch: number
  /** In milliseconds. Can be in the future. */
  startedAt: number
}

export const isRepeat = (voices: VoiceInfo[], { preset, pitch, startedAt }: VoiceInfo) =>
  voices.some(
    (voice) =>
      voice.preset === preset &&
      voice.pitch === pitch &&
      Math.abs(startedAt - voice.startedAt) < REPEAT_MS,
  )

/**
 * The voices that must end before a sound can start: the oldest of the same sound, and then the
 * oldest of all. The voices are in the order in which they started.
 */
export function getVoicesToEnd<Voice extends VoiceInfo>(voices: Voice[], preset: SoundPreset) {
  const own = voices.filter((voice) => voice.preset === preset)
  const ended = own.slice(0, Math.max(0, own.length + 1 - Math.max(1, preset.voices)))
  const others = voices.filter((voice) => !ended.includes(voice))
  return [...ended, ...others.slice(0, Math.max(0, others.length + 1 - MAX_VOICES))]
}
