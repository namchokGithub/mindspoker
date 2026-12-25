import { describe, expect, it } from 'vitest'

import { createGameConfig } from '@/content/game-config'
import { playCheckedRun } from '@/engine/testing'

import { createRunSave, restoreRun } from './run-save'

const config = { ...createGameConfig(), rounds: [{ targetScore: 30 }, { targetScore: 9999 }] }
const { state, actions } = playCheckedRun('save', config)
const save = JSON.parse(JSON.stringify(createRunSave(state, actions)))

describe('restoreRun', () => {
  it('restores the same run, including rewards', () => {
    expect(actions.some(({ type }) => type === 'chooseReward')).toBe(true)
    expect(restoreRun(save)).toEqual({ game: state, actions })
  })

  it('restores a run that has just started', () => {
    expect(restoreRun({ ...save, actions: [] })?.game).toMatchObject({ round: 1, score: 0 })
  })

  it.each<[string, unknown]>([
    ['is missing', undefined],
    ['is not a save', 'text'],
    ['is from another engine version', { ...save, engineVersion: 0 }],
    ['has an unknown action', { ...save, actions: [{ type: 'cheat' }] }],
    ['has an action the engine rejects', { ...save, actions: [{ type: 'nextRound' }] }],
    ['has an incomplete config', { ...save, config: {} }],
    ['has an invalid config', { ...save, config: { ...config, rounds: [] } }],
    [
      'uses a special card that no longer exists',
      {
        ...save,
        actions: [],
        config: {
          ...config,
          enhancementDefinitions: [
            ...config.enhancementDefinitions,
            { id: 'removed', operations: [], retriggers: 0, anySuit: false },
          ],
        },
      },
    ],
    [
      'uses a modifier that no longer exists',
      {
        ...save,
        actions: [],
        config: {
          ...config,
          modifierDefinitions: [
            ...config.modifierDefinitions,
            { id: 'removed', ruleChanges: [], retriggers: [], effects: [] },
          ],
        },
      },
    ],
  ])('returns null when the save %s', (_, value) => {
    expect(restoreRun(value)).toBeNull()
  })
})
