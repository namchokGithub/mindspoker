import { create } from 'zustand'

import type { Difficulty } from '@/content/game-config'

interface SettingsState {
  sound: boolean
  reducedMotion: boolean
  /** Used by the next new run. */
  difficulty: Difficulty
  update: (settings: Partial<Omit<SettingsState, 'update'>>) => void
}

/** Saved by src/persistence. */
export const useSettingsStore = create<SettingsState>()((set) => ({
  sound: true,
  reducedMotion: false,
  difficulty: 'easy',
  update: (settings) => set(settings),
}))
