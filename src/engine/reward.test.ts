import { describe, expect, it } from 'vitest'

import { createDefaultConfig, validateConfig } from './config'
import { applyAction, startRun } from './game'
import { act, createState } from './testing'
import type { GameConfig, GameState } from './types'

const poolIds = ['a', 'b', 'c', 'd', 'e']
const pool: Partial<GameConfig> = {
  modifierDefinitions: poolIds.map((id) => ({ id, ruleChanges: [], retriggers: [], effects: [] })),
  rewardPool: poolIds,
}

/** Wins the current round by playing one king. */
function win(config: Partial<GameConfig> = pool, state: Partial<GameState> = {}) {
  const ready = createState('KS KD', { config, state: { score: 299, ...state } })
  return act(ready, { type: 'playHand', cardIds: ['card-0'] })
}

describe('rewards', () => {
  it('offers different modifiers from the pool after a round', () => {
    const { state, events } = win()

    expect(state.rewardOptions).toHaveLength(3)
    expect(new Set(state.rewardOptions).size).toBe(3)
    expect(poolIds).toEqual(expect.arrayContaining(state.rewardOptions))
    expect(events.at(-1)).toEqual({ type: 'REWARD_OFFERED', definitionIds: state.rewardOptions })
  })

  it('adds the chosen modifier on the right and allows the next round', () => {
    const { state } = win({ ...pool, startingModifierIds: ['a'] })
    const definitionId = state.rewardOptions[1]
    const chosen = act(state, { type: 'chooseReward', definitionId })

    expect(chosen.state.modifiers).toEqual([
      { id: 'modifier-0', definitionId: 'a', counters: {} },
      { id: 'modifier-1', definitionId, counters: {} },
    ])
    expect(chosen.state.rewardOptions).toEqual([])
    expect(chosen.events).toEqual([{ type: 'REWARD_CHOSEN', definitionId }])
    expect(act(chosen.state, { type: 'nextRound' }).state.round).toBe(2)
  })

  it('can be skipped', () => {
    const chosen = act(win().state, { type: 'chooseReward', definitionId: null })

    expect(chosen.state).toMatchObject({ modifiers: [], rewardOptions: [] })
  })

  it('never offers an owned modifier, and offers fewer when the pool runs low', () => {
    const { state } = win({ ...pool, startingModifierIds: ['a', 'b', 'c'] })

    expect(state.rewardOptions.toSorted()).toEqual(['d', 'e'])
  })

  it.each([
    ['the pool is empty', { ...pool, rewardPool: [] }, {}],
    ['every modifier is owned', { ...pool, startingModifierIds: poolIds }, {}],
    ['the run is won', pool, { round: 6, score: 1499 }],
    ['the run is lost', pool, { score: 0, playsRemaining: 1 }],
  ])('offers nothing when %s', (_, config, state) => {
    const next = win(config, state)

    expect(next.state.rewardOptions).toEqual([])
    expect(next.events.some(({ type }) => type === 'REWARD_OFFERED')).toBe(false)
  })

  it('rejects invalid choices and leaving before choosing', () => {
    const { state } = win()
    const missing = poolIds.find((id) => !state.rewardOptions.includes(id))!
    const chosen = act(state, { type: 'chooseReward', definitionId: null }).state

    expect(applyAction(state, { type: 'nextRound' })).toMatchObject({ error: 'REWARD_PENDING' })
    expect(applyAction(state, { type: 'chooseReward', definitionId: missing })).toMatchObject({
      error: 'INVALID_REWARD',
    })
    expect(applyAction(chosen, { type: 'chooseReward', definitionId: null })).toMatchObject({
      error: 'INVALID_STATUS',
    })
  })

  it('do not change how cards are shuffled', () => {
    const deal = (config: Partial<GameConfig>) => {
      const run = startRun({
        runId: 'r',
        seed: 's',
        config: {
          ...createDefaultConfig(),
          rounds: [{ targetScore: 1 }, { targetScore: 1 }],
          ...config,
        },
      })
      let { state } = act(run.state, { type: 'playHand', cardIds: [run.state.hand[0]] })
      if (state.rewardOptions.length > 0) {
        state = act(state, { type: 'chooseReward', definitionId: null }).state
      }
      return act(state, { type: 'nextRound' }).state.hand
    }

    expect(deal(pool)).toEqual(deal({}))
  })

  it('rejects a pool that repeats an ID', () => {
    const config = { ...createDefaultConfig(), ...pool, rewardPool: ['a', 'a'] }

    expect(() => validateConfig(config)).toThrow('rewardPool must not repeat')
  })
})
