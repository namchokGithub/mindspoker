import { create } from 'zustand'

import type { ChallengeId } from '@/content/challenges'
import type { ClassStats } from '@/content/class-stories'
import { classIds, getClass } from '@/content/classes'
import type { Difficulty } from '@/content/game-config'
import { opponentIds, type OpponentId } from '@/content/opponents'
import { countEvents, emptyStats, type PlayStats } from '@/content/quests'
import type { GameEvent, GameState } from '@/engine'

export interface Records {
  /** The most rounds won in one run, for each difficulty. */
  bestRounds: Record<Difficulty, number>
  completedChallenges: ChallengeId[]
  beatenOpponents: OpponentId[]
  /** Used by quests. */
  stats: PlayStats
  /** The same counts, but only for runs with each class. Used by the stories of the classes. */
  classStats: ClassStats
}

interface RecordsState extends Records {
  recordRound: (difficulty: Difficulty, round: number) => void
  completeChallenge: (id: ChallengeId) => void
  /** Counts the events of one action. The state is the one after the action. */
  recordEvents: (events: GameEvent[], state: GameState) => void
}

export const emptyRecords: Records = {
  bestRounds: { easy: 0, normal: 0, hard: 0 },
  completedChallenges: [],
  beatenOpponents: [],
  stats: emptyStats,
  classStats: Object.fromEntries(classIds.map((id) => [id, emptyStats])) as ClassStats,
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
  recordEvents: (events, state) => {
    const { stats, classStats, beatenOpponents } = get()
    const classId = getClass(state.config)
    const isBeaten = (id: OpponentId) =>
      beatenOpponents.includes(id) ||
      events.some((event) => event.type === 'OPPONENT_BEATEN' && event.definitionId === id)
    set({
      stats: countEvents(stats, events, state),
      classStats: classId
        ? { ...classStats, [classId]: countEvents(classStats[classId], events, state) }
        : classStats,
      beatenOpponents: opponentIds.filter(isBeaten),
    })
  },
}))
