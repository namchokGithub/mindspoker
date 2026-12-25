import { describe, expect, it } from 'vitest'

import { createDefaultConfig } from './config'
import { applyAction, previewHand, startRun } from './game'
import { act, createState, expectInvariants, playCheckedRun } from './testing'
import type { ActionError, GameAction, GameState } from './types'

const eventTypes = (events: { type: string }[]) => events.map(({ type }) => type)

describe('startRun', () => {
  it('deals the first round', () => {
    const { state, events } = startRun({ runId: 'r', seed: 's', config: createDefaultConfig() })

    expectInvariants(state)
    expect(state).toMatchObject({
      status: 'playing',
      round: 1,
      score: 0,
      playsRemaining: 4,
      discardsRemaining: 4,
    })
    expect(state.hand).toHaveLength(8)
    expect(eventTypes(events)).toEqual(['RUN_STARTED', 'ROUND_STARTED', 'CARDS_DRAWN'])
  })

  it('is not affected by later changes to the given config', () => {
    const config = createDefaultConfig()
    const { state } = startRun({ runId: 'r', seed: 's', config })
    config.rounds[0].targetScore = 1

    expect(state.config.rounds[0].targetScore).toBe(300)
  })

  it('throws when the config is invalid', () => {
    const config = { ...createDefaultConfig(), deck: [] }

    expect(() => startRun({ runId: 'r', seed: 's', config })).toThrow('deck')
  })
})

describe('playHand', () => {
  it('scores the cards and refills the hand from the draw pile', () => {
    const state = createState('KS KD 7C 2H 3H 4S 5C 9D', { drawPile: '6S 8S JH' })
    const next = act(state, { type: 'playHand', cardIds: ['card-0', 'card-1'] })

    expectInvariants(next.state)
    expect(next.state).toMatchObject({
      score: 60,
      playsRemaining: 3,
      discardsRemaining: 4,
      playedPile: ['card-0', 'card-1'],
      drawPile: ['card-10'],
    })
    expect(next.state.hand.slice(-2)).toEqual(['card-8', 'card-9'])
    expect(eventTypes(next.events)).toEqual(['HAND_PLAYED', 'CARDS_DRAWN'])
  })

  it('wins on the last play when the score exactly reaches the target', () => {
    const state = createState('KS KD 7C', {
      drawPile: '2S',
      state: { score: 240, playsRemaining: 1 },
    })
    const next = act(state, { type: 'playHand', cardIds: ['card-0', 'card-1'] })

    expect(next.state).toMatchObject({ status: 'roundWon', score: 300, drawPile: ['card-3'] })
    expect(eventTypes(next.events)).toEqual(['HAND_PLAYED', 'ROUND_WON'])
  })

  it('loses when no plays remain below the target', () => {
    const state = createState('KS KD 7C', {
      drawPile: '2S',
      state: { score: 239, playsRemaining: 1 },
    })
    const next = act(state, { type: 'playHand', cardIds: ['card-0', 'card-1'] })

    expect(next.state).toMatchObject({ status: 'runLost', score: 299, drawPile: ['card-3'] })
    expect(eventTypes(next.events)).toEqual(['HAND_PLAYED', 'RUN_LOST'])
  })

  it('wins the run in the final round', () => {
    const state = createState('KS KD', { state: { round: 6, score: 1490 } })
    const next = act(state, { type: 'playHand', cardIds: ['card-0', 'card-1'] })

    expect(next.state.status).toBe('runWon')
    expect(eventTypes(next.events)).toEqual(['HAND_PLAYED', 'ROUND_WON', 'RUN_WON'])
  })

  it('loses when no cards are left', () => {
    const next = act(createState('KS KD'), { type: 'playHand', cardIds: ['card-0', 'card-1'] })

    expect(next.state).toMatchObject({ status: 'runLost', playsRemaining: 3 })
  })
})

describe('discardHand', () => {
  it('replaces the cards without scoring', () => {
    const state = createState('KS KD 7C 2H 3H 4S 5C 9D', { drawPile: '6S' })
    const next = act(state, { type: 'discardHand', cardIds: ['card-2', 'card-3'] })

    expectInvariants(next.state)
    expect(next.state).toMatchObject({
      score: 0,
      playsRemaining: 4,
      discardsRemaining: 3,
      discardPile: ['card-2', 'card-3'],
      drawPile: [],
    })
    expect(next.state.hand).toHaveLength(7)
    expect(eventTypes(next.events)).toEqual(['CARDS_DISCARDED', 'CARDS_DRAWN'])
  })

  it('loses when no cards are left', () => {
    const next = act(createState('KS'), { type: 'discardHand', cardIds: ['card-0'] })

    expect(next.state.status).toBe('runLost')
  })
})

describe('nextRound', () => {
  it('resets the round and shuffles the whole deck again', () => {
    const { state: first } = startRun({ runId: 'r', seed: 's', config: createDefaultConfig() })
    const won: GameState = { ...first, status: 'roundWon', score: 350, playsRemaining: 0 }
    const { state, events } = act(won, { type: 'nextRound' })

    expectInvariants(state)
    expect(state).toMatchObject({
      status: 'playing',
      round: 2,
      score: 0,
      playsRemaining: 4,
      discardsRemaining: 4,
    })
    expect([...state.hand, ...state.drawPile]).not.toEqual([...first.hand, ...first.drawPile])
    expect(events[0]).toEqual({ type: 'ROUND_STARTED', round: 2, targetScore: 400 })
  })
})

describe('invalid actions', () => {
  const play = (...cardIds: string[]): GameAction => ({ type: 'playHand', cardIds })
  const discard = (...cardIds: string[]): GameAction => ({ type: 'discardHand', cardIds })

  it.each<[ActionError, GameAction, Partial<GameState>]>([
    ['INVALID_STATUS', play('card-0'), { status: 'roundWon' }],
    ['INVALID_STATUS', play('card-0'), { status: 'runWon' }],
    ['INVALID_STATUS', discard('card-0'), { status: 'runLost' }],
    ['INVALID_STATUS', { type: 'nextRound' }, {}],
    ['INVALID_STATUS', { type: 'reorderModifiers', modifierIds: [] }, { status: 'runWon' }],
    ['INVALID_CARD_COUNT', play(), {}],
    ['INVALID_CARD_COUNT', discard(...[0, 1, 2, 3, 4, 5].map((i) => `card-${i}`)), {}],
    ['DUPLICATE_CARD', play('card-0', 'card-0'), {}],
    ['CARD_NOT_IN_HAND', play('card-6'), {}],
    ['CARD_NOT_IN_HAND', discard('unknown'), {}],
    ['NO_PLAYS_REMAINING', play('card-0'), { playsRemaining: 0 }],
    ['NO_DISCARDS_REMAINING', discard('card-0'), { discardsRemaining: 0 }],
    ['INVALID_MODIFIER_ORDER', { type: 'reorderModifiers', modifierIds: ['modifier-0'] }, {}],
  ])('returns %s', (error, action, changes) => {
    const state = createState('2S 3S 4S 5S 6S 7S', { drawPile: '8S', state: changes })
    const before = JSON.stringify(state)

    expect(applyAction(state, action)).toEqual({ ok: false, error })
    if (action.type === 'playHand') expect(previewHand(state, action.cardIds)).toBeNull()
    expect(JSON.stringify(state)).toBe(before)
  })
})

describe('complete runs', () => {
  it.each(Array.from({ length: 20 }, (_, index) => `seed-${index}`))(
    'stays valid with %s',
    (seed) => {
      playCheckedRun(seed, createDefaultConfig())
    },
  )

  it('reaches a run victory', () => {
    const config = { ...createDefaultConfig(), rounds: [{ targetScore: 1 }, { targetScore: 1 }] }

    expect(playCheckedRun('win', config).state).toMatchObject({ status: 'runWon', round: 2 })
  })
})
