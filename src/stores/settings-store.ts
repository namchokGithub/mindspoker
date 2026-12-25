import { create } from 'zustand'

interface SettingsState {
  sound: boolean
  reducedMotion: boolean
  update: (settings: Partial<Pick<SettingsState, 'sound' | 'reducedMotion'>>) => void
}

/** Saved by src/persistence. */
export const useSettingsStore = create<SettingsState>()((set) => ({
  sound: true,
  reducedMotion: false,
  update: (settings) => set(settings),
}))
