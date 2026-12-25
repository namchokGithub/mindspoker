import { createDeck } from './card'
import { validateConfig } from './config'
import { runEffects, type EffectContext } from './effects'
import { createRngState, shuffle } from './rng'
import { getActiveRules } from './rules'
import { scoreHand } from './score'
import type {
  ActionError,
  ActionResult,
  EffectSource,
  EffectTrigger,
  GameAction,
  GameConfig,
  GameEvent,
  GameState,
  ModifierInstance,
  ScoringResult,
} from './types'

/** Increase when the shape of GameState changes. */
const SCHEMA_VERSION = 3

/** Increase when the same input gives a different result. */
export const ENGINE_VERSION = 3

interface PendingTrigger {
  trigger: EffectTrigger
  context: EffectContext
}

/** A new state being built. Replace its fields; never change the arrays or objects inside. */
interface Turn {
  state: GameState
  events: GameEvent[]
}

function drawCards({ state, events }: Turn, count: number, reason: 'roundStart' | 'refill') {
  const cardIds = moveToHand(state, count)
  if (cardIds.length === 0) return []
  events.push({ type: 'CARDS_DRAWN', cardIds, reason })
  return [{ trigger: 'cardsDrawn', context: { cardCount: cardIds.length } }] as PendingTrigger[]
}

function moveToHand(state: GameState, count: number): string[] {
  const cardIds = state.drawPile.slice(0, Math.max(count, 0))
  state.drawPile = state.drawPile.slice(cardIds.length)
  state.hand = [...state.hand, ...cardIds]
  return cardIds
}

/** Runs triggers in order. Cards drawn by effects add new triggers to the end. */
function runTriggers({ state, events }: Turn, pending: PendingTrigger[]) {
  const queue = [...pending]
  let drawsRemaining = state.config.maxEffectDrawsPerAction

  const drawFromEffect = (count: number, source: EffectSource, trigger: EffectTrigger) => {
    if (state.drawPile.length === 0) return
    if (drawsRemaining === 0) {
      events.push({ type: 'EFFECT_LIMIT_REACHED', source })
      return
    }
    drawsRemaining--
    const cardIds = moveToHand(state, count)
    events.push(
      { type: 'EFFECT_TRIGGERED', source, trigger, outcome: { type: 'drawCards', cardIds } },
      { type: 'CARDS_DRAWN', cardIds, reason: 'effect' },
    )
    queue.push({ trigger: 'cardsDrawn', context: { cardCount: cardIds.length } })
  }

  for (let next = queue.shift(); next; next = queue.shift()) {
    const { trigger, context } = next
    state.modifiers = runEffects(
      state.modifiers,
      state.config,
      trigger,
      context,
      (operation, source) => {
        if (operation.type === 'drawCards') drawFromEffect(operation.count, source, trigger)
        if (operation.type === 'addCounter') {
          events.push({ type: 'EFFECT_TRIGGERED', source, trigger, outcome: operation })
        }
      },
    )
  }
}

function beginRound(turn: Turn, round: number) {
  const { state, events } = turn
  const { config } = state
  const { items, rng } = shuffle(
    state.deck.map(({ id }) => id),
    state.rng.shuffle,
  )
  Object.assign(state, {
    status: 'playing',
    round,
    score: 0,
    playsRemaining: config.playsPerRound,
    discardsRemaining: config.discardsPerRound,
    drawPile: items,
    hand: [],
    playedPile: [],
    discardPile: [],
    rng: { ...state.rng, shuffle: rng },
  } satisfies Partial<GameState>)
  events.push({ type: 'ROUND_STARTED', round, targetScore: config.rounds[round - 1].targetScore })
  runTriggers(turn, drawCards(turn, getActiveRules(state).handSize, 'roundStart'))
}

function winRound(turn: Turn) {
  const { state, events } = turn
  const isFinalRound = state.round === state.config.rounds.length
  state.status = isFinalRound ? 'runWon' : 'roundWon'
  events.push({ type: 'ROUND_WON', round: state.round, score: state.score })
  runTriggers(turn, [{ trigger: 'roundEnded', context: {} }])
  if (isFinalRound) events.push({ type: 'RUN_WON' })
  else offerReward(turn)
}

function offerReward({ state, events }: Turn) {
  const { rewardPool, rewardChoices } = state.config
  const available = rewardPool.filter(
    (reward) =>
      reward.type !== 'modifier' ||
      !state.modifiers.some(({ definitionId }) => definitionId === reward.definitionId),
  )
  const { items, rng } = shuffle(available, state.rng.reward)
  const options = items.slice(0, rewardChoices)
  if (options.length === 0) return

  state.rewardOptions = options
  state.rng = { ...state.rng, reward: rng }
  events.push({ type: 'REWARD_OFFERED', options: [...options] })
}

// Modifiers are never removed, so their count gives an unused ID.
function createModifier(definitionId: string, index: number): ModifierInstance {
  return { id: `modifier-${index}`, definitionId, counters: {} }
}

function chooseReward({ state, events }: Turn, optionIndex: number | null) {
  const reward = optionIndex === null ? null : state.rewardOptions[optionIndex]
  state.rewardOptions = []
  if (reward?.type === 'modifier') {
    const modifier = createModifier(reward.definitionId, state.modifiers.length)
    state.modifiers = [...state.modifiers, modifier]
  }
  if (reward?.type === 'handLevel') {
    const { handType } = reward
    state.handLevels = { ...state.handLevels, [handType]: state.handLevels[handType] + 1 }
  }
  events.push({ type: 'REWARD_CHOSEN', reward })
}

function loseRun(turn: Turn) {
  const { state, events } = turn
  state.status = 'runLost'
  runTriggers(turn, [{ trigger: 'roundEnded', context: {} }])
  events.push({ type: 'RUN_LOST', round: state.round, score: state.score })
}

function refillHand(turn: Turn, pending: PendingTrigger[]) {
  const { state } = turn
  const missingCards = getActiveRules(state).handSize - state.hand.length
  runTriggers(turn, [...pending, ...drawCards(turn, missingCards, 'refill')])
  if (state.hand.length === 0) loseRun(turn)
}

function playHand(turn: Turn, cardIds: string[]) {
  const { state, events } = turn
  const { result, modifiers, events: scoringEvents } = scoreHand(state, cardIds)

  state.modifiers = modifiers
  state.hand = state.hand.filter((id) => !cardIds.includes(id))
  state.playedPile = [...state.playedPile, ...cardIds]
  state.playsRemaining--
  state.score = Math.min(state.score + result.finalScore, Number.MAX_SAFE_INTEGER)
  events.push(
    { type: 'HAND_PLAYED', cardIds: [...cardIds], result, roundScore: state.score },
    ...scoringEvents,
  )

  if (state.score >= state.config.rounds[state.round - 1].targetScore) winRound(turn)
  else if (state.playsRemaining === 0) loseRun(turn)
  else refillHand(turn, [])
}

function discardHand(turn: Turn, cardIds: string[]) {
  const { state, events } = turn
  state.hand = state.hand.filter((id) => !cardIds.includes(id))
  state.discardPile = [...state.discardPile, ...cardIds]
  state.discardsRemaining--
  events.push({ type: 'CARDS_DISCARDED', cardIds: [...cardIds] })
  refillHand(turn, [{ trigger: 'cardsDiscarded', context: { cardCount: cardIds.length } }])
}

function reorderModifiers({ state, events }: Turn, modifierIds: string[]) {
  state.modifiers = modifierIds.map((id) => state.modifiers.find((item) => item.id === id)!)
  events.push({ type: 'MODIFIERS_REORDERED', modifierIds: [...modifierIds] })
}

function findActionError(state: GameState, action: GameAction): ActionError | null {
  switch (action.type) {
    case 'nextRound':
      if (state.status !== 'roundWon') return 'INVALID_STATUS'
      return state.rewardOptions.length > 0 ? 'REWARD_PENDING' : null

    case 'chooseReward': {
      if (state.rewardOptions.length === 0) return 'INVALID_STATUS'
      const { optionIndex } = action
      const isOffered = optionIndex === null || state.rewardOptions[optionIndex] !== undefined
      return isOffered ? null : 'INVALID_REWARD'
    }

    case 'reorderModifiers': {
      if (state.status !== 'playing' && state.status !== 'roundWon') return 'INVALID_STATUS'
      const { modifierIds } = action
      const isComplete =
        modifierIds.length === state.modifiers.length &&
        state.modifiers.every(({ id }) => modifierIds.includes(id))
      return isComplete ? null : 'INVALID_MODIFIER_ORDER'
    }

    case 'playHand':
    case 'discardHand': {
      const { cardIds } = action
      const { minSelectedCards, maxSelectedCards } = state.config
      if (state.status !== 'playing') return 'INVALID_STATUS'
      if (action.type === 'playHand' && state.playsRemaining <= 0) return 'NO_PLAYS_REMAINING'
      if (action.type === 'discardHand' && state.discardsRemaining <= 0) {
        return 'NO_DISCARDS_REMAINING'
      }
      if (cardIds.length < minSelectedCards || cardIds.length > maxSelectedCards) {
        return 'INVALID_CARD_COUNT'
      }
      if (new Set(cardIds).size !== cardIds.length) return 'DUPLICATE_CARD'
      return cardIds.every((id) => state.hand.includes(id)) ? null : 'CARD_NOT_IN_HAND'
    }
  }
}

/** Throws when the configuration is invalid. */
export function startRun(options: { runId: string; seed: string; config: GameConfig }): Turn {
  validateConfig(options.config)
  const { runId, seed } = options
  // Copied so later changes to the caller's object cannot affect the run.
  const config = JSON.parse(JSON.stringify(options.config)) as GameConfig

  const turn: Turn = {
    state: {
      schemaVersion: SCHEMA_VERSION,
      runId,
      seed,
      config,
      status: 'playing',
      round: 1,
      score: 0,
      playsRemaining: 0,
      discardsRemaining: 0,
      deck: createDeck(config),
      drawPile: [],
      hand: [],
      playedPile: [],
      discardPile: [],
      modifiers: config.startingModifierIds.map(createModifier),
      handLevels: {
        highCard: 1,
        pair: 1,
        twoPair: 1,
        threeOfAKind: 1,
        straight: 1,
        flush: 1,
        fullHouse: 1,
        fourOfAKind: 1,
        straightFlush: 1,
      },
      rewardOptions: [],
      rng: {
        shuffle: createRngState(seed, 'shuffle'),
        reward: createRngState(seed, 'reward'),
      },
    },
    events: [{ type: 'RUN_STARTED', runId, seed }],
  }
  beginRound(turn, 1)
  return turn
}

/** Never changes the given state. Invalid actions return an error. */
export function applyAction(state: GameState, action: GameAction): ActionResult {
  const error = findActionError(state, action)
  if (error) return { ok: false, error }

  const turn: Turn = { state: { ...state }, events: [] }
  switch (action.type) {
    case 'playHand':
      playHand(turn, action.cardIds)
      break
    case 'discardHand':
      discardHand(turn, action.cardIds)
      break
    case 'reorderModifiers':
      reorderModifiers(turn, action.modifierIds)
      break
    case 'chooseReward':
      chooseReward(turn, action.optionIndex)
      break
    case 'nextRound':
      beginRound(turn, state.round + 1)
  }
  return { ok: true, ...turn }
}

/** Returns the score this hand would get, or null when it cannot be played. */
export function previewHand(state: GameState, cardIds: string[]): ScoringResult | null {
  if (findActionError(state, { type: 'playHand', cardIds })) return null
  return scoreHand(state, cardIds).result
}
