import { describe, expect, it } from 'vitest'

import { createDefaultConfig, validateConfig } from './config'
import { applyAction, previewHand, startRun } from './game'
import { act, createState } from './testing'
import type { GameConfig, GameState, Reward } from './types'

const poolIds = ['a', 'b', 'c', 'd', 'e']
const pool: Partial<GameConfig> = {
  modifierDefinitions: poolIds.map((id) => ({ id, ruleChanges: [], retriggers: [], effects: [] })),
  rewardPool: poolIds.map((definitionId) => ({ type: 'modifier', definitionId })),
}
const levelPool: Partial<GameConfig> = { rewardPool: [{ type: 'handLevel', handType: 'pair' }] }

const getIds = (rewards: Reward[]) =>
  rewards.map((reward) => (reward.type === 'modifier' ? reward.definitionId : reward.type))

/** Wins the current round by playing one king. */
function win(config: Partial<GameConfig> = pool, state: Partial<GameState> = {}) {
  const ready = createState('KS KD', { config, state: { score: 199, ...state } })
  return act(ready, { type: 'playHand', cardIds: ['card-0'] })
}

describe('rewards', () => {
  it('offers different modifiers from the pool after a round', () => {
    const { state, events } = win()

    expect(state.rewardOptions).toHaveLength(3)
    expect(new Set(getIds(state.rewardOptions)).size).toBe(3)
    expect(poolIds).toEqual(expect.arrayContaining(getIds(state.rewardOptions)))
    expect(events.at(-1)).toEqual({ type: 'REWARD_OFFERED', options: state.rewardOptions })
  })

  it('adds the chosen modifier on the right and allows the next round', () => {
    const { state } = win({ ...pool, startingModifierIds: ['a'] })
    const reward = state.rewardOptions[1]
    const [definitionId] = getIds([reward])
    const chosen = act(state, { type: 'chooseReward', optionIndex: 1 })

    expect(chosen.state.modifiers).toEqual([
      { id: 'modifier-0', definitionId: 'a', counters: {} },
      { id: 'modifier-1', definitionId, counters: {} },
    ])
    expect(chosen.state.rewardOptions).toEqual([])
    expect(chosen.events).toEqual([{ type: 'REWARD_CHOSEN', reward }])
    expect(act(chosen.state, { type: 'nextRound' }).state.round).toBe(2)
  })

  it('can be skipped', () => {
    const chosen = act(win().state, { type: 'chooseReward', optionIndex: null })

    expect(chosen.state).toMatchObject({ modifiers: [], rewardOptions: [] })
  })

  it('never offers an owned modifier, and offers fewer when the pool runs low', () => {
    const { state } = win({ ...pool, startingModifierIds: ['a', 'b', 'c'] })

    expect(getIds(state.rewardOptions).toSorted()).toEqual(['d', 'e'])
  })

  it.each([
    ['the pool is empty', { ...pool, rewardPool: [] }, {}],
    ['every modifier is owned', { ...pool, startingModifierIds: poolIds }, {}],
    ['the run is won', pool, { round: 6, score: 999 }],
    ['the run is lost', pool, { score: 0, playsRemaining: 1 }],
  ])('offers nothing when %s', (_, config, state) => {
    const next = win(config, state)

    expect(next.state.rewardOptions).toEqual([])
    expect(next.events.some(({ type }) => type === 'REWARD_OFFERED')).toBe(false)
  })

  it('rejects invalid choices and leaving before choosing', () => {
    const { state } = win()
    const chosen = act(state, { type: 'chooseReward', optionIndex: null }).state

    expect(applyAction(state, { type: 'nextRound' })).toMatchObject({ error: 'REWARD_PENDING' })
    for (const optionIndex of [-1, 0.5, 3]) {
      expect(applyAction(state, { type: 'chooseReward', optionIndex })).toMatchObject({
        error: 'INVALID_REWARD',
      })
    }
    expect(applyAction(chosen, { type: 'chooseReward', optionIndex: null })).toMatchObject({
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
        state = act(state, { type: 'chooseReward', optionIndex: null }).state
      }
      return act(state, { type: 'nextRound' }).state.hand
    }

    expect(deal(pool)).toEqual(deal({}))
  })

  it.each<[string, GameConfig['rewardPool'], string]>([
    [
      'repeats a modifier',
      [
        { type: 'modifier', definitionId: 'a' },
        { type: 'modifier', definitionId: 'a' },
      ],
      'must not repeat',
    ],
    [
      'repeats a hand',
      [
        { type: 'handLevel', handType: 'pair' },
        { type: 'handLevel', handType: 'pair' },
      ],
      'must not repeat',
    ],
    ['has an unknown modifier', [{ type: 'modifier', definitionId: 'x' }], 'unknown ID x'],
    ['has an unknown hand', [{ type: 'handLevel', handType: 'x' as 'pair' }], 'unknown ID x'],
  ])('rejects a pool that %s', (_, rewardPool, message) => {
    const config = { ...createDefaultConfig(), ...pool, rewardPool }

    expect(() => validateConfig(config)).toThrow(message)
  })
})

describe('hand levels', () => {
  it('raises only the chosen hand, and keeps it in later rounds', () => {
    const { state, events } = act(win(levelPool).state, { type: 'chooseReward', optionIndex: 0 })

    expect(events).toEqual([
      { type: 'REWARD_CHOSEN', reward: { type: 'handLevel', handType: 'pair' } },
    ])
    expect(state.modifiers).toEqual([])
    const next = act(state, { type: 'nextRound' }).state
    expect(Object.entries(next.handLevels).filter(([, level]) => level !== 1)).toEqual([
      ['pair', 2],
    ])
  })

  it('can offer the same hand again', () => {
    const { handLevels } = createState('KS')
    const { state } = win(levelPool, { handLevels: { ...handLevels, pair: 4 } })

    expect(act(state, { type: 'chooseReward', optionIndex: 0 }).state.handLevels.pair).toBe(5)
  })

  it.each([
    ['uses the base values at level 1', 'KS KD', 1, 30, 2],
    ['adds one gain at level 2', 'KS KD', 2, 45, 4],
    ['adds two gains at level 3', 'KS KD', 3, 60, 6],
  ])('%s', (_, hand, level, totalChips, multiplier) => {
    const { handLevels } = createState(hand)
    const state = createState(hand, { state: { handLevels: { ...handLevels, pair: level } } })
    const result = previewHand(state, state.hand)

    expect(result).toMatchObject({ handType: 'pair', handLevel: level, totalChips, multiplier })
  })

  it('uses the straight flush level for a royal straight flush', () => {
    const hand = 'AS KS QS JS 10S'
    const { handLevels } = createState(hand)
    const state = createState(hand, { state: { handLevels: { ...handLevels, straightFlush: 2 } } })

    // (120 + 40) + 51 card chips, and 8 + 5.
    expect(previewHand(state, state.hand)).toMatchObject({
      handType: 'royalStraightFlush',
      handLevel: 2,
      totalChips: 211,
      multiplier: 13,
    })
  })
})
