import { create } from 'zustand'

interface TabState {
  /** True after the game was opened in a newer tab. This tab must not save anything after that. */
  isReplaced: boolean
}

/** Set by src/persistence. */
export const useTabStore = create<TabState>()(() => ({ isReplaced: false }))
