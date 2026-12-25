import { create } from 'zustand'

import { createGameConfig } from '@/content/game-config'
import {
  applyAction,
  startRun,
  type ActionError,
  type GameAction,
  type GameConfig,
  type GameEvent,
  type GameState,
} from '@/engine'
import { useSettingsStore } from '@/stores/settings-store'

interface GameStore {
  game: GameState | null
  /** Successful actions of the current run, used for replays. */
  actions: GameAction[]
  /** Events of the latest change, for display only. */
  eventBatch: { id: number; events: GameEvent[] } | null
  /** Starts a new random run, or the given seed and configuration again. */
  startRun: (replay?: { seed: string; config: GameConfig }) => void
  dispatch: (action: GameAction) => ActionError | null
}

// crypto.randomUUID is unavailable when testing on a phone over plain HTTP.
function createRandomId(): string {
  const values = crypto.getRandomValues(new Uint32Array(2))
  return Array.from(values, (value) => value.toString(36)).join('')
}

export const useGameStore = create<GameStore>()((set, get) => {
  const nextBatch = (events: GameEvent[]) => ({ id: (get().eventBatch?.id ?? 0) + 1, events })

  return {
    game: null,
    actions: [],
    eventBatch: null,

    startRun: (replay) => {
      const { state, events } = startRun({
        runId: createRandomId(),
        seed: replay?.seed ?? createRandomId(),
        config: replay?.config ?? createGameConfig(useSettingsStore.getState().difficulty),
      })
      set({ game: state, actions: [], eventBatch: nextBatch(events) })
    },

    dispatch: (action) => {
      const { game, actions } = get()
      if (!game) return 'INVALID_STATUS'

      const result = applyAction(game, action)
      if (!result.ok) return result.error

      set({
        game: result.state,
        actions: [...actions, action],
        eventBatch: nextBatch(result.events),
      })
      return null
    },
  }
})
