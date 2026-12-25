import { Howl } from 'howler'

import { useSettingsStore } from '@/stores/settings-store'

export type SoundName = 'select' | 'slide' | 'chips' | 'multiplier' | 'reward' | 'win' | 'lose'

const loaded = new Map<SoundName, Howl>()

/** A rate above 1 raises the pitch. */
export function playSound(name: SoundName, rate = 1) {
  if (!useSettingsStore.getState().sound) return

  let sound = loaded.get(name)
  if (!sound) {
    sound = new Howl({ src: `${import.meta.env.BASE_URL}audio/${name}.wav`, volume: 0.5 })
    loaded.set(name, sound)
  }
  sound.rate(rate, sound.play())
}
