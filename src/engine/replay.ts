import { applyAction, ENGINE_VERSION, startRun } from './game'
import type { GameEvent, GameState, ReplayRecord } from './types'

/** Throws when the record is from another engine version or contains an invalid action. */
export function replayRun(record: ReplayRecord): { state: GameState; events: GameEvent[] } {
  if (record.engineVersion !== ENGINE_VERSION) {
    throw new Error(`Cannot replay engine version ${record.engineVersion} on ${ENGINE_VERSION}`)
  }

  let { state, events } = startRun(record)
  record.actions.forEach((action, index) => {
    const result = applyAction(state, action)
    if (!result.ok) throw new Error(`Replay action ${index} failed: ${result.error}`)
    state = result.state
    events = [...events, ...result.events]
  })
  return { state, events }
}
