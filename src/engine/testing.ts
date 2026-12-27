// Helpers shared by tests. Not part of the public engine API.
import { expect } from 'vitest'

import { createDefaultConfig } from './config'
import { applyAction, ENGINE_VERSION, previewHand, previewSacrifice, startRun } from './game'
import { replayRun } from './replay'
import { getTargetScore } from './rules'
import type { Card, GameAction, GameConfig, GameEvent, GameState, Rank, Suit } from './types'

const SUITS: Record<string, Suit> = { S: 'spades', H: 'hearts', D: 'diamonds', C: 'clubs' }

/** Parses text such as "KH 10S" into cards with IDs card-0, card-1, and so on. */
export function parseCards(text: string): Card[] {
  return text.split(' ').map((code, index) => ({
    id: `card-${index}`,
    rank: code.slice(0, -1) as Rank,
    suit: SUITS[code.slice(-1)],
  }))
}

export function deepFreeze<T>(value: T): T {
  if (typeof value === 'object' && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value)
    Object.values(value).forEach(deepFreeze)
  }
  return value
}

/** A frozen, playable state with a known hand and draw pile. IDs continue from hand to pile. */
export function createState(
  hand: string,
  options: { drawPile?: string; config?: Partial<GameConfig>; state?: Partial<GameState> } = {},
): GameState {
  const deck = parseCards(options.drawPile ? `${hand} ${options.drawPile}` : hand)
  const handSize = parseCards(hand).length
  const config = {
    ...createDefaultConfig(),
    deck: deck.map(({ rank, suit }) => ({ rank, suit })),
    ...options.config,
  }
  const ids = deck.map(({ id }) => id)
  const { state } = startRun({ runId: 'test', seed: 'test', config })
  return deepFreeze({
    ...state,
    hand: ids.slice(0, handSize),
    drawPile: ids.slice(handSize),
    modifiers: state.modifiers.map((modifier) => ({ ...modifier, counters: {} })),
    targetScore: getTargetScore(state.config, options.state?.round ?? 1),
    ...options.state,
  })
}

export function act(
  state: GameState,
  action: GameAction,
): { state: GameState; events: GameEvent[] } {
  const result = applyAction(state, action)
  if (!result.ok) throw new Error(result.error)
  return result
}

export function expectInvariants(state: GameState) {
  const zones = [...state.drawPile, ...state.hand, ...state.playedPile, ...state.discardPile]
  expect(zones.toSorted()).toEqual(state.deck.map(({ id }) => id).toSorted())
  expect(new Set(zones).size).toBe(zones.length)
  expect(new Set(state.modifiers.map(({ id }) => id)).size).toBe(state.modifiers.length)
  expect(state.playsRemaining).toBeGreaterThanOrEqual(0)
  expect(state.discardsRemaining).toBeGreaterThanOrEqual(0)
  expect(state.sacrificesRemaining).toBeGreaterThanOrEqual(0)
  expect(state.deck.every((card) => !(card.enhancementId && card.evolutionId))).toBe(true)
  expect(Number.isSafeInteger(state.money) && state.money >= 0).toBe(true)
  expect(state.contractOffers.length === 0 || state.status === 'roundWon').toBe(true)
  expect(state.nextOpponentId === null || state.status === 'roundWon').toBe(true)
  expect(state.targetScore).toBeGreaterThanOrEqual(getTargetScore(state.config, state.round))
  expect(state.shop === null || state.status === 'roundWon').toBe(true)
  expect(Number.isSafeInteger(state.score) && state.score >= 0).toBe(true)
  expect(JSON.parse(JSON.stringify(state))).toEqual(state)
}

/**
 * Plays a run with repeatable pseudo-random choices and checks every step:
 * invariants, preview, scoring steps, serialization, and replay.
 */
export function playCheckedRun(seed: string, config: GameConfig) {
  const options = { runId: 'checked', seed, config: deepFreeze(config) }
  let { state, events } = startRun(options)
  const actions: GameAction[] = []
  let choice = seed.length

  const choose = (limit: number) => {
    choice = (choice * 1103515245 + 12345) % 2147483648
    return Math.floor((choice / 2147483648) * limit)
  }

  while (state.status !== 'runLost') {
    if (state.status === 'runWon' && config.endlessGrowth === null) break
    expectInvariants(state)
    let action: GameAction = { type: 'nextRound' }
    if (state.status === 'runWon') action = { type: 'continueRun' }
    else if (state.rewardOptions.length > 0) {
      const index = choose(state.rewardOptions.length + 1)
      action = {
        type: 'chooseReward',
        optionIndex: index < state.rewardOptions.length ? index : null,
      }
    } else if (
      state.contractOffers.length > 0 &&
      choose(2) === 0 &&
      applyAction(state, { type: 'acceptContract', definitionId: state.contractOffers[0] }).ok
    ) {
      action = { type: 'acceptContract', definitionId: state.contractOffers[0] }
    } else if (state.shop && choose(3) > 0) {
      const affordable: GameAction[] = state.shop.items.flatMap(({ price, sold }, itemIndex) =>
        sold || price > state.money ? [] : [{ type: 'buyItem', itemIndex }],
      )
      if (state.shop.rerollPrice <= state.money) affordable.push({ type: 'rerollShop' })
      const { removalPrice } = state.shop
      if (removalPrice <= state.money && state.deck.length > config.shop.minDeckSize) {
        affordable.push({ type: 'removeCard', cardId: state.deck[choose(state.deck.length)].id })
      }
      if (affordable.length > 0) action = affordable[choose(affordable.length)]
    } else if (state.status === 'playing') {
      const pool = [...state.hand]
      const count = Math.min(1 + choose(5), pool.length)
      const cardIds = Array.from({ length: count }, () => pool.splice(choose(pool.length), 1)[0])
      const isDiscard = state.discardsRemaining > 0 && choose(2) === 0
      action = { type: isDiscard ? 'discardHand' : 'playHand', cardIds }
      const sacrifice = previewSacrifice(state, cardIds)
      if (typeof sacrifice === 'object') {
        const evolutions = config.evolutionDefinitions
        action = {
          type: 'sacrificeHand',
          cardIds,
          evolvedCardIds: sacrifice.eligibleCardIds.slice(0, sacrifice.evolveCount),
          evolutionId: evolutions[choose(evolutions.length)].id,
        }
      }
    }

    const preview = action.type === 'playHand' ? previewHand(state, action.cardIds) : null
    const result = act(deepFreeze(state), action)
    // A state restored from JSON must continue in exactly the same way.
    expect(act(JSON.parse(JSON.stringify(state)), action)).toEqual(result)

    const played = result.events.find((event) => event.type === 'HAND_PLAYED')
    if (played) {
      expect(played.result).toEqual(preview)
      const { steps, totalChips, multiplier } = played.result
      steps.forEach((step, index) => {
        expect(step.before).toEqual(steps[index - 1]?.after ?? { chips: 0, multiplier: 0 })
      })
      expect(steps.at(-1)!.after).toEqual({ chips: totalChips, multiplier })
    }

    state = result.state
    events = [...events, ...result.events]
    actions.push(action)
  }

  expectInvariants(state)
  expect(replayRun({ ...options, engineVersion: ENGINE_VERSION, actions })).toEqual({
    state,
    events,
  })
  return { state, events, actions }
}
