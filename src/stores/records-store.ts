import { create } from 'zustand'

import type { ChallengeId } from '@/content/challenges'
import type { Difficulty } from '@/content/game-config'

interface RecordsState {
  /** The most rounds won in one run, for each difficulty. */
  bestRounds: Record<Difficulty, number>
  completedChallenges: ChallengeId[]
  recordRound: (difficulty: Difficulty, round: number) => void
  completeChallenge: (id: ChallengeId) => void
}

/** Saved by src/persistence. */
export const useRecordsStore = create<RecordsState>()((set, get) => ({
  bestRounds: { easy: 0, normal: 0 },
  completedChallenges: [],
  recordRound: (difficulty, round) => {
    const { bestRounds } = get()
    if (round > bestRounds[difficulty]) {
      set({ bestRounds: { ...bestRounds, [difficulty]: round } })
    }
  },
  completeChallenge: (id) => {
    const { completedChallenges } = get()
    if (!completedChallenges.includes(id)) {
      set({ completedChallenges: [...completedChallenges, id] })
    }
  },
}))
