import { describe, expect, it } from 'vitest'

import { createDefaultConfig } from './config'
import { applyAction, previewHand, previewSacrifice, startRun } from './game'
import { act, createState, expectInvariants, playCheckedRun } from './testing'
import type { ActionError, GameAction, GameConfig, GameState } from './types'

const config: Partial<GameConfig> = {
  sacrificesPerRound: 1,
  evolutionDefinitions: [
    {
      id: 'power',
      trigger: 'cardScored',
      operations: [{ type: 'addChips', amount: 40 }],
      needsMatchingRank: false,
    },
    {
      id: 'resonance',
      trigger: 'cardScored',
      operations: [{ type: 'timesMultiplier', amount: 1.5 }],
      needsMatchingRank: true,
    },
    {
      id: 'vigil',
      trigger: 'cardHeld',
      operations: [{ type: 'timesMultiplier', amount: 1.5 }],
    },
    { id: 'tribute', trigger: 'cardDiscarded', money: 2 },
  ],
}

function sacrifice(cardIds: string[], evolvedCardIds: string[], evolutionId = 'power'): GameAction {
  return { type: 'sacrificeHand', cardIds, evolvedCardIds, evolutionId }
}

/** Gives cards of a state an evolution or an enhancement. */
function changeCards(
  state: GameState,
  ids: string[],
  change: { evolutionId: string } | { enhancementId: string },
): GameState {
  return {
    ...state,
    deck: state.deck.map((card) => (ids.includes(card.id) ? { ...card, ...change } : card)),
  }
}

describe('sacrificeHand', () => {
  const state = createState('KH KS 2D 3C', { drawPile: '9D 8D 7D 6D 5C 4C', config })

  it('uses a play, scores nothing, and keeps only the evolved card in the hand', () => {
    const result = act(state, sacrifice(['card-0', 'card-1', 'card-2'], ['card-1']))

    expect(result.state).toMatchObject({
      score: 0,
      playsRemaining: 3,
      discardsRemaining: 4,
      sacrificesRemaining: 0,
      playedPile: ['card-0', 'card-2'],
    })
    expect(result.state.hand.slice(0, 2)).toEqual(['card-1', 'card-3'])
    expect(result.state.hand).toHaveLength(8)
    expect(result.state.deck.filter((card) => card.evolutionId)).toEqual([
      { id: 'card-1', rank: 'K', suit: 'spades', evolutionId: 'power' },
    ])
    expect(result.events.map(({ type }) => type)).toEqual(['HAND_SACRIFICED', 'CARDS_DRAWN'])
    expectInvariants(result.state)
  })

  it.each<[string, string, number]>([
    ['pair', 'KH KS', 1],
    ['twoPair', 'KH KS 2D 2C', 2],
    ['threeOfAKind', 'KH KS KD', 2],
    ['straight', '2H 3S 4D 5C 6C', 3],
    ['flush', '2H 4H 6H 8H 9H', 3],
    ['fullHouse', 'KH KS KD 2C 2D', 3],
  ])('evolves the right number of cards for %s', (handType, hand, evolveCount) => {
    const state = createState(hand, { config })
    expect(previewSacrifice(state, state.hand)).toEqual({
      handType,
      eligibleCardIds: state.hand,
      evolveCount,
    })
  })

  it('leaves out special and evolved cards', () => {
    const special = changeCards(state, ['card-0'], { enhancementId: 'x' })
    expect(previewSacrifice(special, ['card-0', 'card-1'])).toMatchObject({
      eligibleCardIds: ['card-1'],
      evolveCount: 1,
    })
    const evolved = changeCards(special, ['card-1'], { evolutionId: 'power' })
    expect(previewSacrifice(evolved, ['card-0', 'card-1'])).toBe('HAND_CANNOT_EVOLVE')
  })

  it.each<[ActionError, GameAction, Partial<GameState>]>([
    ['INVALID_STATUS', sacrifice(['card-0', 'card-1'], ['card-0']), { status: 'runLost' }],
    [
      'NO_SACRIFICES_REMAINING',
      sacrifice(['card-0', 'card-1'], ['card-0']),
      { sacrificesRemaining: 0 },
    ],
    ['LAST_PLAY', sacrifice(['card-0', 'card-1'], ['card-0']), { playsRemaining: 1 }],
    ['INVALID_CARD_COUNT', sacrifice([], []), {}],
    ['DUPLICATE_CARD', sacrifice(['card-0', 'card-0'], ['card-0']), {}],
    ['CARD_NOT_IN_HAND', sacrifice(['card-0', 'card-4'], ['card-0']), {}],
    ['HAND_CANNOT_EVOLVE', sacrifice(['card-0'], ['card-0']), {}],
    ['INVALID_EVOLUTION', sacrifice(['card-0', 'card-1'], []), {}],
    ['INVALID_EVOLUTION', sacrifice(['card-0', 'card-1'], ['card-0', 'card-1']), {}],
    ['INVALID_EVOLUTION', sacrifice(['card-0', 'card-1', 'card-2'], ['card-2']), {}],
    ['INVALID_EVOLUTION', sacrifice(['card-0', 'card-1'], ['card-0'], 'unknown'), {}],
  ])('rejects %s', (error, action, change) => {
    expect(applyAction({ ...state, ...change }, action)).toEqual({ ok: false, error })
  })

  it('is off by default', () => {
    const state = createState('KH KS')
    expect(previewSacrifice(state, state.hand)).toBe('NO_SACRIFICES_REMAINING')
  })

  it('comes back in the next round, and cards stay evolved', () => {
    const evolved = act(state, sacrifice(['card-0', 'card-1'], ['card-0'])).state
    const next = act({ ...evolved, status: 'roundWon' }, { type: 'nextRound' }).state
    expect(next.sacrificesRemaining).toBe(1)
    expect(next.deck.find(({ id }) => id === 'card-0')?.evolutionId).toBe('power')
  })
})

describe('evolved cards', () => {
  const pair = createState('KH KS 2D', { config })
  const getScore = (state: GameState, cardIds: string[]) => previewHand(state, cardIds)?.finalScore

  it('adds chips when a Power card scores', () => {
    const state = changeCards(pair, ['card-0'], { evolutionId: 'power' })
    // (10 + 10 + 40 + 10) x 2
    expect(getScore(state, ['card-0', 'card-1'])).toBe(140)
  })

  it('multiplies only when Resonance has another scoring card of its rank', () => {
    const state = changeCards(pair, ['card-0'], { evolutionId: 'resonance' })
    // (10 + 10 + 10) x 2 x 1.5
    expect(getScore(state, ['card-0', 'card-1'])).toBe(90)
    // (5 + 10) x 1
    expect(getScore(state, ['card-0', 'card-2'])).toBe(15)
  })

  it('multiplies for each Vigil card that is held, but not for one that is played', () => {
    const state = changeCards(
      createState('KH KS 2D 3C', { config }),
      ['card-1', 'card-2', 'card-3'],
      {
        evolutionId: 'vigil',
      },
    )
    // (10 + 10 + 10) x 2 x 1.5 x 1.5
    expect(getScore(state, ['card-0', 'card-1'])).toBe(135)
    expect(getScore(state, ['card-0', 'card-1', 'card-2'])).toBe(90)
  })

  it('earns money for each Tribute card that is discarded, but not when it is played', () => {
    const state = changeCards(
      createState('KH KS 2D 3C', { drawPile: '9D 8D 7D 6D', config }),
      ['card-0', 'card-1'],
      { evolutionId: 'tribute' },
    )
    const { state: next, events } = act(state, {
      type: 'discardHand',
      cardIds: ['card-0', 'card-1', 'card-2'],
    })
    expect(next.money).toBe(4)
    expect(events.map(({ type }) => type)).toEqual([
      'CARDS_DISCARDED',
      'EFFECT_TRIGGERED',
      'EFFECT_TRIGGERED',
      'CARDS_DRAWN',
    ])
    expect(events[1]).toEqual({
      type: 'EFFECT_TRIGGERED',
      source: { type: 'card', cardId: 'card-0' },
      trigger: 'cardsDiscarded',
      outcome: { type: 'addMoney', amount: 2 },
    })
    expect(act(state, { type: 'playHand', cardIds: ['card-0'] }).state.money).toBe(0)
  })

  it('does nothing when the card does not score', () => {
    const state = changeCards(pair, ['card-2'], { evolutionId: 'power' })
    expect(getScore(state, ['card-0', 'card-1', 'card-2'])).toBe(60)
  })
})

it('rejects a config with sacrifices but no evolutions', () => {
  const invalid = { ...createDefaultConfig(), sacrificesPerRound: 1 }
  expect(() => startRun({ runId: 'r', seed: 's', config: invalid })).toThrow('evolutionDefinitions')
})

it('keeps every rule and replays runs with sacrifices', () => {
  const easyRounds = Array.from({ length: 6 }, () => ({ targetScore: 60 }))
  const runs = Array.from({ length: 20 }, (_, index) =>
    playCheckedRun(`sacrifice-${index}`, {
      ...createDefaultConfig(),
      ...config,
      rounds: easyRounds,
    }),
  )
  expect(runs.some(({ actions }) => actions.some(({ type }) => type === 'sacrificeHand'))).toBe(
    true,
  )
})
