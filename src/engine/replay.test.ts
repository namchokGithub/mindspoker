import { expect, it } from 'vitest'

import { createDefaultConfig } from './config'
import { ENGINE_VERSION } from './game'
import { replayRun } from './replay'
import type { ReplayRecord } from './types'

// Successful replays are covered by playCheckedRun in the game and modifier tests.
const record: ReplayRecord = {
  engineVersion: ENGINE_VERSION,
  runId: 'r',
  seed: 's',
  config: createDefaultConfig(),
  actions: [],
}

it('rejects a record from another engine version', () => {
  expect(() => replayRun({ ...record, engineVersion: ENGINE_VERSION + 1 })).toThrow('version')
})

it('rejects a record with an invalid action', () => {
  expect(() => replayRun({ ...record, actions: [{ type: 'nextRound' }] })).toThrow(
    'Replay action 0 failed: INVALID_STATUS',
  )
})
