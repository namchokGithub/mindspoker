import { create } from 'zustand'

import type { Difficulty } from '@/content/game-config'
import { detectLanguage, type Language } from '@/i18n/languages'

interface SettingsState {
  language: Language
  sound: boolean
  reducedMotion: boolean
  /** Used by the next new run. */
  difficulty: Difficulty
  update: (settings: Partial<Omit<SettingsState, 'update'>>) => void
}

/** Saved by src/persistence. */
export const useSettingsStore = create<SettingsState>()((set) => ({
  // Used until the player has saved settings.
  language: detectLanguage(navigator.languages),
  sound: true,
  reducedMotion: false,
  difficulty: 'easy',
  update: (settings) => set(settings),
}))
