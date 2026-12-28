import { Howl } from 'howler'

import { useSettingsStore } from '@/stores/settings-store'

const soundNames = ['select', 'slide', 'chips', 'multiplier', 'reward', 'win', 'lose'] as const
export type SoundName = (typeof soundNames)[number]

const loaded = new Map<SoundName, Howl>()

function getSound(name: SoundName): Howl {
  let sound = loaded.get(name)
  if (!sound) {
    sound = new Howl({ src: `${import.meta.env.BASE_URL}audio/${name}.wav`, volume: 0.5 })
    loaded.set(name, sound)
  }
  return sound
}

/**
 * Starts the audio system of the browser, which can stop the page for a moment. Call this when a
 * page opens, so the first sound does not interrupt the player.
 */
export function prepareSounds() {
  if (useSettingsStore.getState().sound) soundNames.forEach(getSound)
}

/** A rate above 1 raises the pitch. */
export function playSound(name: SoundName, rate = 1) {
  if (!useSettingsStore.getState().sound) return
  const sound = getSound(name)
  sound.rate(rate, sound.play())
}
