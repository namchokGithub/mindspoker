import { describe, expect, it } from 'vitest'

import { createDefaultConfig } from './config'
import { applyAction, startRun } from './game'
import { act, createState, playCheckedRun } from './testing'
import type { ContractDefinition, GameAction, GameConfig, GameState } from './types'

type Condition = ContractDefinition['condition']

const noDiscards: Condition = { stat: 'discardsUsed', comparison: 'atMost', value: 0 }

const define = (condition: Condition, id = 'test'): ContractDefinition => ({
  id,
  stake: 3,
  payout: 7,
  condition,
})

const play: GameAction = { type: 'playHand', cardIds: ['card-0', 'card-1'] }
const discard: GameAction = { type: 'discardHand', cardIds: ['card-2'] }

const evolutions: Partial<GameConfig> = {
  sacrificesPerRound: 1,
  evolutionDefinitions: [
    { id: 'evolution', trigger: 'cardScored', operations: [], needsMatchingRank: false },
  ],
}

/** A pair of kings scores 60. The run has three rounds with this target. */
function createRound(
  condition: Condition,
  options: { target?: number; config?: Partial<GameConfig>; state?: Partial<GameState> } = {},
) {
  return createState('KH KS 2D 3C', {
    drawPile: '9D 8D 7D 6D 5C 4C',
    config: {
      ...evolutions,
      contractDefinitions: [define(condition)],
      contractChoices: 1,
      rounds: [1, 2, 3, 4].map(() => ({ targetScore: options.target ?? 60 })),
      ...options.config,
    },
    state: { contract: { definitionId: 'test', status: 'active' }, ...options.state },
  })
}

describe('offers', () => {
  it('offers contracts after a won round and takes the stake', () => {
    const won = act(createRound(noDiscards, { state: { contract: null, money: 5 } }), play)
    expect(won.state).toMatchObject({ contractOffers: ['test'], contract: null })
    expect(won.events.at(-1)).toEqual({ type: 'CONTRACTS_OFFERED', definitionIds: ['test'] })

    const accept: GameAction = { type: 'acceptContract', definitionId: 'test' }
    const accepted = act(won.state, accept)
    expect(accepted.state).toMatchObject({
      money: 2,
      contractOffers: [],
      contract: { definitionId: 'test', status: 'active' },
    })
    expect(accepted.events).toEqual([{ type: 'CONTRACT_ACCEPTED', definitionId: 'test', stake: 3 }])
    // Only one contract for each round.
    expect(applyAction(accepted.state, accept)).toEqual({ ok: false, error: 'INVALID_CONTRACT' })

    const next = act(accepted.state, { type: 'nextRound' }).state
    expect(next.contract).toEqual({ definitionId: 'test', status: 'active' })
  })

  it('is optional, and the offer ends when the round starts', () => {
    const { state } = act(createRound(noDiscards, { state: { contract: null } }), play)
    expect(act(state, { type: 'nextRound' }).state).toMatchObject({
      contractOffers: [],
      contract: null,
    })
  })

  it('rejects a contract without enough money', () => {
    const { state } = act(createRound(noDiscards, { state: { contract: null, money: 2 } }), play)
    expect(applyAction(state, { type: 'acceptContract', definitionId: 'test' })).toEqual({
      ok: false,
      error: 'NOT_ENOUGH_MONEY',
    })
  })

  it('offers nothing before the last round, but offers again in endless mode', () => {
    const state = createRound(noDiscards, {
      config: { rounds: [{ targetScore: 60 }, { targetScore: 60 }], endlessGrowth: 1.5 },
      state: { contract: null },
    })
    expect(act(state, play).state.contractOffers).toEqual([])
    const won = act({ ...state, round: 2 }, play).state
    expect(won).toMatchObject({ status: 'runWon', contractOffers: [] })
    expect(act(won, { type: 'continueRun' }).state.contractOffers).toEqual(['test'])
  })

  it.each<[string, Condition, Partial<GameConfig>]>([
    ['free', noDiscards, { discardsPerRound: 0 }],
    [
      'impossible',
      { stat: 'sacrificesUsed', comparison: 'atLeast', value: 1 },
      { sacrificesPerRound: 0 },
    ],
  ])('leaves out a contract that is %s in this run', (_, condition, config) => {
    const state = createRound(condition, { config, state: { contract: null } })
    expect(act(state, play).state.contractOffers).toEqual([])
  })
})

describe('results', () => {
  it('pays when the round is won and keeps the result until the next round', () => {
    const { state, events } = act(createRound(noDiscards), play)
    expect(state).toMatchObject({
      money: 7,
      contract: { definitionId: 'test', status: 'completed' },
    })
    expect(events.map(({ type }) => type)).toEqual([
      'HAND_PLAYED',
      'ROUND_WON',
      'CONTRACT_COMPLETED',
      'CONTRACTS_OFFERED',
    ])
    expect(act(state, { type: 'nextRound' }).state.contract).toBeNull()
  })

  it('fails as soon as the condition is broken, and only once', () => {
    const broken = act(createRound(noDiscards), discard)
    expect(broken.state.contract?.status).toBe('failed')
    expect(broken.events.map(({ type }) => type)).toEqual([
      'CARDS_DISCARDED',
      'CONTRACT_FAILED',
      'CARDS_DRAWN',
    ])
    const won = act(broken.state, play)
    expect(won.state).toMatchObject({ status: 'roundWon', money: 0 })
    expect(won.events.map(({ type }) => type)).not.toContain('CONTRACT_FAILED')
  })

  it.each<[string, Condition, Partial<GameState>, number, string]>([
    [
      '2 plays used',
      { stat: 'playsUsed', comparison: 'atMost', value: 2 },
      { playsRemaining: 3 },
      60,
      'completed',
    ],
    [
      '3 plays used',
      { stat: 'playsUsed', comparison: 'atMost', value: 2 },
      { playsRemaining: 2 },
      60,
      'failed',
    ],
    [
      '150% of the target',
      { stat: 'scorePercent', comparison: 'atLeast', value: 150 },
      {},
      40,
      'completed',
    ],
    [
      'less than 150%',
      { stat: 'scorePercent', comparison: 'atLeast', value: 150 },
      {},
      41,
      'failed',
    ],
    [
      'the last play',
      { stat: 'playsLeft', comparison: 'atMost', value: 0 },
      { playsRemaining: 1 },
      60,
      'completed',
    ],
    [
      'a play left',
      { stat: 'playsLeft', comparison: 'atMost', value: 0 },
      { playsRemaining: 2 },
      60,
      'failed',
    ],
    [
      'a sacrifice',
      { stat: 'sacrificesUsed', comparison: 'atLeast', value: 1 },
      { sacrificesRemaining: 0 },
      60,
      'completed',
    ],
    ['no sacrifice', { stat: 'sacrificesUsed', comparison: 'atLeast', value: 1 }, {}, 60, 'failed'],
  ])('decides %s', (_, condition, change, target, status) => {
    const state = createRound(condition, { target })
    expect(act({ ...state, ...change }, play).state.contract?.status).toBe(status)
  })

  it('counts a sacrifice as a play', () => {
    const state = createRound({ stat: 'playsUsed', comparison: 'atMost', value: 0 })
    const { events } = act(state, {
      type: 'sacrificeHand',
      cardIds: ['card-0', 'card-1'],
      evolvedCardIds: ['card-0'],
      evolutionId: 'evolution',
    })
    expect(events.map(({ type }) => type)).toContain('CONTRACT_FAILED')
  })

  it('does not fail early while the condition can still become true', () => {
    const state = createRound(
      { stat: 'playsLeft', comparison: 'atMost', value: 0 },
      { target: 200 },
    )
    expect(act(state, play).state.contract?.status).toBe('active')
  })
})

it('rejects a payout that does not cover the stake', () => {
  const config = {
    ...createDefaultConfig(),
    contractDefinitions: [{ ...define(noDiscards), payout: 3 }],
  }
  expect(() => startRun({ runId: 'r', seed: 's', config })).toThrow('payout')
})

it('keeps every rule and replays runs with contracts', () => {
  const runs = Array.from({ length: 20 }, (_, index) =>
    playCheckedRun(`contract-${index}`, {
      ...createDefaultConfig(),
      ...evolutions,
      contractDefinitions: [
        define(noDiscards, 'a'),
        define({ stat: 'playsLeft', comparison: 'atMost', value: 0 }, 'b'),
      ],
      contractChoices: 1,
      roundMoney: 5,
      rounds: Array.from({ length: 6 }, () => ({ targetScore: 40 })),
    }),
  )
  const types = new Set(runs.flatMap(({ events }) => events.map(({ type }) => type)))
  expect(types).toContain('CONTRACT_COMPLETED')
  expect(types).toContain('CONTRACT_FAILED')
})
