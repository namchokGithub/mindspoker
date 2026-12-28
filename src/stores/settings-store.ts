import { create } from 'zustand'

import type { Difficulty } from '@/content/game-config'
import { defaultLanguage, type Language } from '@/i18n/languages'

interface SettingsState {
  language: Language
  /** Turns all sound and music on or off, without changing the volumes. */
  sound: boolean
  /** From 0 to 1. */
  volumes: { master: number; effects: number; music: number }
  reducedMotion: boolean
  /** Used by the next new run. */
  difficulty: Difficulty
  update: (settings: Partial<Omit<SettingsState, 'update'>>) => void
}

/** Saved by src/persistence. */
export const useSettingsStore = create<SettingsState>()((set) => ({
  // Used until the player has saved settings.
  language: defaultLanguage,
  sound: true,
  volumes: { master: 0.67, effects: 1, music: 1 },
  reducedMotion: false,
  difficulty: 'easy',
  update: (settings) => set(settings),
}))
