import { create } from 'zustand'

interface SettingsState {
  sound: boolean
  music: boolean
  reducedMotion: boolean
  update: (settings: Partial<Pick<SettingsState, 'sound' | 'music' | 'reducedMotion'>>) => void
}

/** In-memory only until local persistence is added. */
export const useSettingsStore = create<SettingsState>()((set) => ({
  sound: true,
  music: true,
  reducedMotion: false,
  update: (settings) => set(settings),
}))
