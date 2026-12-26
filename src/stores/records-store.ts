import { create } from 'zustand'

import type { ChallengeId } from '@/content/challenges'
import type { Difficulty } from '@/content/game-config'

export interface Records {
  /** The most rounds won in one run, for each difficulty. */
  bestRounds: Record<Difficulty, number>
  completedChallenges: ChallengeId[]
}

interface RecordsState extends Records {
  recordRound: (difficulty: Difficulty, round: number) => void
  completeChallenge: (id: ChallengeId) => void
}

export const emptyRecords: Records = {
  bestRounds: { easy: 0, normal: 0 },
  completedChallenges: [],
}

/** Records of the active profile. Saved by src/persistence. */
export const useRecordsStore = create<RecordsState>()((set, get) => ({
  ...emptyRecords,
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
