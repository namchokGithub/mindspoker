import { create } from 'zustand'

import { getChallenge } from '@/content/challenges'
import { getCompletedClassChapters, type ClassChapter } from '@/content/class-stories'
import { getDifficulty } from '@/content/game-config'
import {
  getCompletedChapters,
  getCompletedQuests,
  type Chapter,
  type Quest,
} from '@/content/quests'
import {
  applyAction,
  startRun,
  type ActionError,
  type GameAction,
  type GameConfig,
  type GameEvent,
  type GameState,
} from '@/engine'
import { createRandomId } from '@/lib/random-id'
import { useRecordsStore } from '@/stores/records-store'

interface GameStore {
  game: GameState | null
  /** Successful actions of the current run, used for replays. */
  actions: GameAction[]
  /** Events of the latest change, for display only. */
  eventBatch: {
    id: number
    events: GameEvent[]
    completedQuests: Quest[]
    completedChapters: Chapter[]
    completedClassChapters: ClassChapter[]
  } | null
  /** Uses a random seed unless one is given. */
  startRun: (options: { seed?: string; config: GameConfig }) => void
  dispatch: (action: GameAction) => ActionError | null
}

export const useGameStore = create<GameStore>()((set, get) => {
  const nextBatch = (
    events: GameEvent[],
    completedQuests: Quest[] = [],
    completedChapters: Chapter[] = [],
    completedClassChapters: ClassChapter[] = [],
  ) => ({
    id: (get().eventBatch?.id ?? 0) + 1,
    events,
    completedQuests,
    completedChapters,
    completedClassChapters,
  })

  return {
    game: null,
    actions: [],
    eventBatch: null,

    startRun: (options) => {
      const { state, events } = startRun({
        runId: createRandomId(),
        seed: options.seed ?? createRandomId(),
        config: options.config,
      })
      set({ game: state, actions: [], eventBatch: nextBatch(events) })
    },

    dispatch: (action) => {
      const { game, actions } = get()
      if (!game) return 'INVALID_STATUS'

      const result = applyAction(game, action)
      if (!result.ok) return result.error

      const records = useRecordsStore.getState()
      const completedBefore = getCompletedQuests(records)
      const classChaptersBefore = getCompletedClassChapters(records.classStats)
      const chapterCountBefore = getCompletedChapters(records).length
      records.recordEvents(result.events, result.state)
      const difficulty = getDifficulty(game.config)
      if (difficulty && result.events.some(({ type }) => type === 'ROUND_WON')) {
        records.recordRound(difficulty, game.round)
      }
      const challenge = getChallenge(game.config)
      if (challenge && result.events.some(({ type }) => type === 'RUN_WON')) {
        records.completeChallenge(challenge)
      }

      const newRecords = useRecordsStore.getState()
      const completedQuests = getCompletedQuests(newRecords).filter(
        (quest) => !completedBefore.includes(quest),
      )
      const completedChapters = getCompletedChapters(newRecords).slice(chapterCountBefore)
      const completedClassChapters = getCompletedClassChapters(newRecords.classStats).filter(
        (chapter) => !classChaptersBefore.includes(chapter),
      )
      set({
        game: result.state,
        actions: [...actions, action],
        eventBatch: nextBatch(
          result.events,
          completedQuests,
          completedChapters,
          completedClassChapters,
        ),
      })
      return null
    },
  }
})
