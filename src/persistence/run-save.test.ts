import { describe, expect, it } from 'vitest'

import { createGameConfig } from '@/content/game-config'
import { applyRelics, relicIds } from '@/content/relics'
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

  it('restores a run with a removed card', () => {
    const { shop } = config
    const run = playCheckedRun('removed', {
      ...config,
      rounds: [{ targetScore: 1 }, { targetScore: 9999 }],
      roundMoney: 50,
      shop: { ...shop, size: 0, cardSize: 1, rerollPrice: 999 },
    })

    expect(run.actions.some(({ type }) => type === 'removeCard')).toBe(true)
    const removedSave = JSON.parse(JSON.stringify(createRunSave(run.state, run.actions)))
    expect(restoreRun(removedSave)).toEqual({ game: run.state, actions: run.actions })
  })

  it.each(relicIds)('restores a run with the relic %s', (id) => {
    const run = playCheckedRun('relic', applyRelics(config, [id]))
    const relicSave = JSON.parse(JSON.stringify(createRunSave(run.state, run.actions)))
    expect(restoreRun(relicSave)).toEqual({ game: run.state, actions: run.actions })
  })

  it('restores a run with an opponent', () => {
    const run = playCheckedRun('duel', {
      ...config,
      rounds: [{ targetScore: 9999, opponentIds: ['past-self'] }],
    })
    expect(run.state.opponent!.revealedCards.length).toBeGreaterThan(0)
    const duelSave = JSON.parse(JSON.stringify(createRunSave(run.state, run.actions)))
    expect(restoreRun(duelSave)).toEqual({ game: run.state, actions: run.actions })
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
    [
      'uses an opponent that no longer exists',
      {
        ...save,
        actions: [],
        config: {
          ...config,
          opponentDefinitions: [
            ...config.opponentDefinitions,
            { ...config.opponentDefinitions[0], id: 'removed' },
          ],
        },
      },
    ],
  ])('returns null when the save %s', (_, value) => {
    expect(restoreRun(value)).toBeNull()
  })
})
