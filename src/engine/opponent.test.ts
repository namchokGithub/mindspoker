import { describe, expect, it } from 'vitest'

import { createDefaultConfig } from './config'
import { startRun } from './game'
import { getMaxTargetScore } from './opponent'
import { act, createState, playCheckedRun } from './testing'
import type { GameAction, GameConfig, GameState, OpponentState } from './types'

const config: Partial<GameConfig> = {
  opponentDefinitions: [
    { id: 'a', raisedBy: { type: 'cardRank', ranks: ['K'] }, raisePercent: 20, money: 3 },
    { id: 'b', raisedBy: { type: 'cardSuit', suits: ['hearts'] }, raisePercent: 5, money: 0 },
  ],
  rounds: [{ targetScore: 100, opponentIds: ['a'] }, { targetScore: 200 }],
}
const king = { rank: 'K', suit: 'spades' } as const
const two = { rank: '2', suit: 'hearts' } as const
const opponent: OpponentState = {
  definitionId: 'a',
  hiddenCards: [king, two, king],
  revealedCards: [],
}

const create = (state: Partial<GameState> = {}, changes: Partial<GameConfig> = {}) =>
  createState('2S 2D 9C', {
    drawPile: '4H 5D 7C 8S JH QD 3C 6S',
    config: { ...config, ...changes },
    state: { opponent, ...state },
  })
const play: GameAction = { type: 'playHand', cardIds: ['card-2'] }

describe('revealing cards', () => {
  it('raises the target by a percentage of the first target, only for a matching card', () => {
    const first = act(create(), play)
    expect(first.state).toMatchObject({ targetScore: 120, status: 'playing' })
    expect(first.events).toContainEqual({
      type: 'OPPONENT_REVEALED',
      definitionId: 'a',
      card: { ...king, isRaise: true },
      targetScore: 120,
    })

    const second = act(first.state, { type: 'playHand', cardIds: ['card-0'] }).state
    expect(second.targetScore).toBe(120)
    const third = act(second, { type: 'playHand', cardIds: ['card-1'] }).state
    expect(third.targetScore).toBe(140)
    expect(third.opponent).toEqual({
      definitionId: 'a',
      hiddenCards: [],
      revealedCards: [
        { ...king, isRaise: true },
        { ...two, isRaise: false },
        { ...king, isRaise: true },
      ],
    })
  })

  it('also happens after a sacrifice, but not after a discard', () => {
    const state = create(
      {},
      {
        sacrificesPerRound: 1,
        evolutionDefinitions: [{ id: 'coin', trigger: 'cardDiscarded', money: 1 }],
      },
    )
    const sacrifice = act(state, {
      type: 'sacrificeHand',
      cardIds: ['card-0', 'card-1'],
      evolvedCardIds: ['card-0'],
      evolutionId: 'coin',
    }).state
    expect(sacrifice.targetScore).toBe(120)

    const discard = act(state, { type: 'discardHand', cardIds: ['card-0'] }).state
    expect(discard).toMatchObject({ targetScore: 100, opponent })
  })

  it('never happens after the play that wins or loses the round', () => {
    // One nine scores 14.
    const won = act(create({ score: 86 }), play)
    expect(won.state).toMatchObject({ status: 'roundWon', targetScore: 100, opponent })
    const lost = act(create({ playsRemaining: 1 }), play)
    expect(lost.state).toMatchObject({ status: 'runLost', targetScore: 100, opponent })
  })

  it('needs the raised target to win', () => {
    const raised = { targetScore: 120 }
    expect(act(create({ ...raised, score: 105 }), play).state.status).toBe('playing')
    expect(act(create({ ...raised, score: 106 }), play).state.status).toBe('roundWon')
  })

  it('knows the highest possible target', () => {
    expect(getMaxTargetScore(create())).toBe(160)
    expect(getMaxTargetScore(create({ opponent: null }))).toBe(100)
  })
})

it('pays for a win and reports the raises', () => {
  const revealedCards = [
    { ...king, isRaise: true },
    { ...two, isRaise: false },
  ]
  const { state, events } = act(
    create({ score: 999, opponent: { ...opponent, revealedCards } }),
    play,
  )
  expect(state.money).toBe(3)
  expect(events).toContainEqual({ type: 'OPPONENT_BEATEN', definitionId: 'a', raises: 1, money: 3 })
})

it('uses the raised target for contracts', () => {
  const contractDefinitions: GameConfig['contractDefinitions'] = [
    {
      id: 'over',
      stake: 1,
      payout: 2,
      condition: { stat: 'scorePercent', comparison: 'atLeast', value: 150 },
    },
  ]
  const contract = { definitionId: 'over', status: 'active' } as const
  // The score of 170 is 170% of the first target, but only 142% of the raised one.
  const raised = create({ score: 156, targetScore: 120, contract }, { contractDefinitions })
  expect(act(raised, play).state.contract!.status).toBe('failed')
})

describe('choosing an opponent', () => {
  const start = (seed: string, changes: Partial<GameConfig> = {}) =>
    startRun({ runId: 'r', seed, config: { ...createDefaultConfig(), ...config, ...changes } })

  it('hides one card for each play except the last', () => {
    const { opponent: seated, nextOpponentId } = start('s').state
    expect(seated).toMatchObject({ definitionId: 'a', revealedCards: [] })
    expect(seated!.hiddenCards).toHaveLength(3)
    expect(nextOpponentId).toBeNull()
    expect(start('s', { playsPerRound: 1 }).state.opponent!.hiddenCards).toEqual([])
  })

  it('picks from the list of the round with the seed', () => {
    const rounds = [{ targetScore: 1, opponentIds: ['a', 'b'] }]
    const ids = Array.from(
      { length: 20 },
      (_, index) => start(`s${index}`, { rounds }).state.opponent!.definitionId,
    )
    expect(new Set(ids)).toEqual(new Set(['a', 'b']))
  })

  it('announces the next one after a win, and seats it in the next round', () => {
    const rounds = [{ targetScore: 1 }, { targetScore: 100, opponentIds: ['b'] }]
    const won = act(create({ opponent: null }, { rounds }), play).state
    expect(won).toMatchObject({ status: 'roundWon', opponent: null, nextOpponentId: 'b' })

    const next = act(won, { type: 'nextRound' }).state
    expect(next).toMatchObject({ nextOpponentId: null, opponent: { definitionId: 'b' } })
  })

  it('appears at the interval in endless mode', () => {
    const endless = { endlessGrowth: 1.5, endlessOpponentInterval: 3 }
    const next = (round: number) =>
      act(create({ round, score: 99_999, opponent: null }, endless), play).state.nextOpponentId
    expect(next(4)).toBeNull()
    expect(next(5)).not.toBeNull()
    expect(next(6)).toBeNull()
  })
})

it('keeps every invariant and replays exactly', () => {
  const full: GameConfig = {
    ...createDefaultConfig(),
    ...config,
    rounds: [1, 40, 60].map((targetScore) => ({ targetScore, opponentIds: ['a', 'b'] })),
    endlessGrowth: 1.5,
    endlessOpponentInterval: 1,
  }
  const runs = Array.from({ length: 20 }, (_, seed) => playCheckedRun(`duel-${seed}`, full))
  const types = new Set(runs.flatMap(({ events }) => events.map(({ type }) => type)))
  expect(types).toContain('OPPONENT_REVEALED')
  expect(types).toContain('OPPONENT_BEATEN')
})
