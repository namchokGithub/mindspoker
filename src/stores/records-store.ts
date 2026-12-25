import { create } from 'zustand'

import type { Difficulty } from '@/content/game-config'

interface RecordsState {
  /** The most rounds won in one run, for each difficulty. */
  bestRounds: Record<Difficulty, number>
  recordRound: (difficulty: Difficulty, round: number) => void
}

/** Saved by src/persistence. */
export const useRecordsStore = create<RecordsState>()((set, get) => ({
  bestRounds: { easy: 0, normal: 0 },
  recordRound: (difficulty, round) => {
    const { bestRounds } = get()
    if (round > bestRounds[difficulty]) {
      set({ bestRounds: { ...bestRounds, [difficulty]: round } })
    }
  },
}))
