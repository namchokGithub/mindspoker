import { createDeck, getEvolution } from './card'
import { validateConfig } from './config'
import { getContractDefinition, isBroken, isConditionMet, isOfferable } from './contract'
import { runEffects, type EffectContext } from './effects'
import { createOpponent, getOpponentDefinition, pickOpponent, revealCard } from './opponent'
import { createRngState, shuffle } from './rng'
import { getActiveRules, getRoundMoney, getTargetScore } from './rules'
import { evaluateSacrifice, scoreHand } from './score'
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
  Reward,
  RngState,
  SacrificePreview,
  ScoringResult,
  ShopItem,
} from './types'

/** Increase when the shape of GameState changes. */
const SCHEMA_VERSION = 12

/** Increase when the same input gives a different result. */
export const ENGINE_VERSION = 13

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
    targetScore: getTargetScore(config, round),
    shop: null,
    contractOffers: [],
    // An accepted contract starts now. The result of an earlier one is no longer needed.
    contract: state.contract?.status === 'active' ? state.contract : null,
    playsRemaining: config.playsPerRound,
    discardsRemaining: config.discardsPerRound,
    sacrificesRemaining: config.sacrificesPerRound,
    lastHandType: null,
    drawPile: items,
    hand: [],
    playedPile: [],
    discardPile: [],
    rng: { ...state.rng, shuffle: rng },
  } satisfies Partial<GameState>)
  seatOpponent(state)
  events.push({ type: 'ROUND_STARTED', round, targetScore: state.targetScore })
  runTriggers(turn, drawCards(turn, getActiveRules(state).handSize, 'roundStart'))
}

function chooseNextOpponent(state: GameState, round: number) {
  const { id, rng } = pickOpponent(state.config, round, state.rng.opponent)
  state.nextOpponentId = id
  state.rng = { ...state.rng, opponent: rng }
}

/** The chosen opponent takes the seat with new cards. */
function seatOpponent(state: GameState) {
  const { config, nextOpponentId } = state
  state.nextOpponentId = null
  state.opponent = null
  if (nextOpponentId === null) return
  const { opponent, rng } = createOpponent(config, nextOpponentId, state.rng.opponent)
  state.opponent = opponent
  state.rng = { ...state.rng, opponent: rng }
}

/** The opponent answers a play that did not win the round. */
function answerPlay({ state, events }: Turn) {
  if (!state.opponent || state.opponent.hiddenCards.length === 0) return
  const { revealed, opponent, targetScore } = revealCard(state)
  Object.assign(state, { opponent, targetScore } satisfies Partial<GameState>)
  const { definitionId } = opponent
  events.push({ type: 'OPPONENT_REVEALED', definitionId, card: revealed, targetScore })
}

function beatOpponent({ state, events }: Turn) {
  if (!state.opponent) return
  const { definitionId, revealedCards } = state.opponent
  const { money } = getOpponentDefinition(state.config, definitionId)
  const raises = revealedCards.filter(({ isRaise }) => isRaise).length
  state.money += money
  events.push({ type: 'OPPONENT_BEATEN', definitionId, raises, money })
}

function winRound(turn: Turn) {
  const { state, events } = turn
  const isFinalRound = state.round === state.config.rounds.length
  state.status = isFinalRound ? 'runWon' : 'roundWon'
  events.push({ type: 'ROUND_WON', round: state.round, score: state.score })
  runTriggers(turn, [{ trigger: 'roundEnded', context: {} }])
  settleContract(turn)
  beatOpponent(turn)
  if (isFinalRound) events.push({ type: 'RUN_WON' })
  else prepareNextRound(turn)
}

function prepareNextRound(turn: Turn) {
  chooseNextOpponent(turn.state, turn.state.round + 1)
  earnMoney(turn)
  offerReward(turn)
  if (turn.state.rewardOptions.length === 0) openShop(turn)
}

function failContract({ state, events }: Turn) {
  const { definitionId } = state.contract!
  const { stake } = getContractDefinition(state.config, definitionId)
  state.contract = { definitionId, status: 'failed' }
  events.push({ type: 'CONTRACT_FAILED', definitionId, stake })
}

/** Fails the contract as soon as it cannot be completed, so the player knows at once. */
function checkContract(turn: Turn) {
  const { state } = turn
  if (state.contract?.status !== 'active') return
  if (isBroken(state, getContractDefinition(state.config, state.contract.definitionId))) {
    failContract(turn)
  }
}

/** Decides the contract when the round is won. */
function settleContract(turn: Turn) {
  const { state, events } = turn
  if (state.contract?.status !== 'active') return
  const { definitionId } = state.contract
  const definition = getContractDefinition(state.config, definitionId)
  if (!isConditionMet(state, definition)) {
    failContract(turn)
    return
  }
  state.contract = { definitionId, status: 'completed' }
  state.money += definition.payout
  events.push({ type: 'CONTRACT_COMPLETED', definitionId, payout: definition.payout })
}

function offerContracts({ state, events }: Turn) {
  const { contractDefinitions, contractChoices, rounds } = state.config
  // Money has no use after the last round.
  if (contractChoices === 0 || state.round + 1 === rounds.length) return
  const available = contractDefinitions.filter((item) => isOfferable(state.config, item))
  const { items, rng } = shuffle(available, state.rng.contract)
  const definitionIds = items.slice(0, contractChoices).map(({ id }) => id)
  if (definitionIds.length === 0) return
  state.contractOffers = definitionIds
  state.rng = { ...state.rng, contract: rng }
  events.push({ type: 'CONTRACTS_OFFERED', definitionIds: [...definitionIds] })
}

function acceptContract({ state, events }: Turn, definitionId: string) {
  const { stake } = getContractDefinition(state.config, definitionId)
  state.money -= stake
  state.contract = { definitionId, status: 'active' }
  state.contractOffers = []
  events.push({ type: 'CONTRACT_ACCEPTED', definitionId, stake })
}

/** The final round now counts as any other won round, so it gives money, a reward, and a shop. */
function continueRun(turn: Turn) {
  turn.state.status = 'roundWon'
  turn.events.push({ type: 'RUN_CONTINUED' })
  prepareNextRound(turn)
}

function earnMoney({ state, events }: Turn) {
  const amount = getRoundMoney(state)
  if (amount === 0) return
  state.money += amount
  events.push({ type: 'MONEY_EARNED', amount })
}

/** Picks different rewards at random, without modifiers the player already owns. */
function pickRewards(state: GameState, count: number, rng: RngState) {
  const available = state.config.rewardPool.filter(
    (reward) =>
      reward.type !== 'modifier' ||
      !state.modifiers.some(({ definitionId }) => definitionId === reward.definitionId),
  )
  const shuffled = shuffle(available, rng)
  return { rewards: shuffled.items.slice(0, count), rng: shuffled.rng }
}

function offerReward({ state, events }: Turn) {
  const { rewards, rng } = pickRewards(state, state.config.rewardChoices, state.rng.reward)
  if (rewards.length === 0) return

  state.rewardOptions = rewards
  state.rng = { ...state.rng, reward: rng }
  events.push({ type: 'REWARD_OFFERED', options: [...rewards] })
}

function stockShop(state: GameState): ShopItem[] {
  const { cardPool, deck } = state.config
  const { size, cardSize, modifierPrice, handLevelPrice, cardPrice } = state.config.shop
  const { rewards, rng } = pickRewards(state, size, state.rng.shop)
  const enhancements = shuffle(cardPool, rng)
  const cards = shuffle(deck, enhancements.rng)
  state.rng = { ...state.rng, shop: cards.rng }

  const items = rewards.map((reward): ShopItem => ({
    reward,
    price: reward.type === 'modifier' ? modifierPrice : handLevelPrice,
    sold: false,
  }))
  const cardItems = enhancements.items.slice(0, cardSize).map((enhancementId, index): ShopItem => {
    // A small deck can have fewer cards than the shop needs.
    const { rank, suit } = cards.items[index % cards.items.length]
    return { reward: { type: 'card', rank, suit, enhancementId }, price: cardPrice, sold: false }
  })
  return [...items, ...cardItems]
}

/** Everything the player can spend money on before the next round. */
function openShop(turn: Turn) {
  offerContracts(turn)
  const { state, events } = turn
  const items = stockShop(state)
  if (items.length === 0) return
  const { rerollPrice, removalPrice } = state.config.shop
  state.shop = { items, rerollPrice, removalPrice }
  events.push({ type: 'SHOP_OPENED', items: [...items] })
}

function rerollShop({ state, events }: Turn) {
  const shop = state.shop!
  const price = shop.rerollPrice
  state.money -= price
  const items = stockShop(state)
  state.shop = { ...shop, items, rerollPrice: price + state.config.shop.rerollPriceIncrease }
  events.push({ type: 'SHOP_REROLLED', items: [...items], price })
}

function buyItem({ state, events }: Turn, itemIndex: number) {
  const shop = state.shop!
  const { reward, price } = shop.items[itemIndex]
  state.money -= price
  state.shop = {
    ...shop,
    items: shop.items.map((item, index) => (index === itemIndex ? { ...item, sold: true } : item)),
  }
  addReward(state, reward)
  events.push({ type: 'ITEM_BOUGHT', reward, price })
}

function removeCard({ state, events }: Turn, cardId: string) {
  const shop = state.shop!
  const price = shop.removalPrice
  const card = state.deck.find(({ id }) => id === cardId)!
  const isKept = (id: string) => id !== cardId
  state.money -= price
  state.shop = { ...shop, removalPrice: price + state.config.shop.removalPriceIncrease }
  state.deck = state.deck.filter(({ id }) => isKept(id))
  state.drawPile = state.drawPile.filter(isKept)
  state.hand = state.hand.filter(isKept)
  state.playedPile = state.playedPile.filter(isKept)
  state.discardPile = state.discardPile.filter(isKept)
  events.push({ type: 'CARD_REMOVED', card, price })
}

// Modifiers are never removed, so their count gives an unused ID.
function createModifier(definitionId: string, index: number): ModifierInstance {
  return { id: `modifier-${index}`, definitionId, counters: {} }
}

function addReward(state: GameState, reward: Reward) {
  switch (reward.type) {
    case 'modifier': {
      const modifier = createModifier(reward.definitionId, state.modifiers.length)
      state.modifiers = [...state.modifiers, modifier]
      break
    }
    case 'handLevel': {
      const { handType } = reward
      state.handLevels = { ...state.handLevels, [handType]: state.handLevels[handType] + 1 }
      break
    }
    case 'card': {
      const id = `card-${state.nextCardIndex}`
      state.nextCardIndex++
      const { rank, suit, enhancementId } = reward
      state.deck = [...state.deck, { id, rank, suit, enhancementId }]
      // Every card must be in one place. The next round shuffles the whole deck.
      state.drawPile = [...state.drawPile, id]
    }
  }
}

function chooseReward(turn: Turn, optionIndex: number | null) {
  const { state, events } = turn
  const reward = optionIndex === null ? null : state.rewardOptions[optionIndex]
  state.rewardOptions = []
  if (reward) addReward(state, reward)
  events.push({ type: 'REWARD_CHOSEN', reward })
  openShop(turn)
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
  state.lastHandType = result.handType
  state.hand = state.hand.filter((id) => !cardIds.includes(id))
  state.playedPile = [...state.playedPile, ...cardIds]
  state.playsRemaining--
  state.score = Math.min(state.score + result.finalScore, Number.MAX_SAFE_INTEGER)
  events.push(
    { type: 'HAND_PLAYED', cardIds: [...cardIds], result, roundScore: state.score },
    ...scoringEvents,
  )

  if (state.score >= state.targetScore) {
    winRound(turn)
    return
  }
  checkContract(turn)
  if (state.playsRemaining === 0) {
    loseRun(turn)
    return
  }
  answerPlay(turn)
  refillHand(turn, [])
}

function earnFromDiscards({ state, events }: Turn, cardIds: string[]) {
  for (const cardId of cardIds) {
    const evolution = getEvolution(
      state.deck.find(({ id }) => id === cardId)!,
      state.config,
    )
    if (evolution?.trigger !== 'cardDiscarded') continue
    state.money += evolution.money
    events.push({
      type: 'EFFECT_TRIGGERED',
      source: { type: 'card', cardId },
      trigger: 'cardsDiscarded',
      outcome: { type: 'addMoney', amount: evolution.money },
    })
  }
}

function discardHand(turn: Turn, cardIds: string[]) {
  const { state, events } = turn
  state.hand = state.hand.filter((id) => !cardIds.includes(id))
  state.discardPile = [...state.discardPile, ...cardIds]
  state.discardsRemaining--
  events.push({ type: 'CARDS_DISCARDED', cardIds: [...cardIds] })
  earnFromDiscards(turn, cardIds)
  checkContract(turn)
  refillHand(turn, [{ trigger: 'cardsDiscarded', context: { cardCount: cardIds.length } }])
}

function sacrificeHand(
  turn: Turn,
  { cardIds, evolvedCardIds, evolutionId }: Extract<GameAction, { type: 'sacrificeHand' }>,
) {
  const { state, events } = turn
  const { handType } = evaluateSacrifice(state, cardIds)
  const spentCardIds = cardIds.filter((id) => !evolvedCardIds.includes(id))

  state.deck = state.deck.map((card) =>
    evolvedCardIds.includes(card.id) ? { ...card, evolutionId } : card,
  )
  state.hand = state.hand.filter((id) => !spentCardIds.includes(id))
  state.playedPile = [...state.playedPile, ...spentCardIds]
  state.playsRemaining--
  state.sacrificesRemaining--
  events.push({
    type: 'HAND_SACRIFICED',
    cardIds: [...cardIds],
    handType,
    evolvedCardIds: [...evolvedCardIds],
    evolutionId,
  })
  checkContract(turn)
  answerPlay(turn)
  refillHand(turn, [])
}

function reorderModifiers({ state, events }: Turn, modifierIds: string[]) {
  state.modifiers = modifierIds.map((id) => state.modifiers.find((item) => item.id === id)!)
  events.push({ type: 'MODIFIERS_REORDERED', modifierIds: [...modifierIds] })
}

function findSelectionError(state: GameState, cardIds: string[]): ActionError | null {
  const { minSelectedCards, maxSelectedCards } = state.config
  if (cardIds.length < minSelectedCards || cardIds.length > maxSelectedCards) {
    return 'INVALID_CARD_COUNT'
  }
  if (new Set(cardIds).size !== cardIds.length) return 'DUPLICATE_CARD'
  return cardIds.every((id) => state.hand.includes(id)) ? null : 'CARD_NOT_IN_HAND'
}

/** Checks everything except the choice of cards and evolution. */
function findSacrificeError(state: GameState, cardIds: string[]): ActionError | null {
  if (state.status !== 'playing') return 'INVALID_STATUS'
  if (state.sacrificesRemaining <= 0) return 'NO_SACRIFICES_REMAINING'
  if (state.playsRemaining <= 1) return 'LAST_PLAY'
  const error = findSelectionError(state, cardIds)
  if (error) return error
  return evaluateSacrifice(state, cardIds).evolveCount > 0 ? null : 'HAND_CANNOT_EVOLVE'
}

function findActionError(state: GameState, action: GameAction): ActionError | null {
  switch (action.type) {
    case 'nextRound':
      if (state.status !== 'roundWon') return 'INVALID_STATUS'
      return state.rewardOptions.length > 0 ? 'REWARD_PENDING' : null

    case 'continueRun':
      return state.status === 'runWon' && state.config.endlessGrowth !== null
        ? null
        : 'INVALID_STATUS'

    case 'chooseReward': {
      if (state.rewardOptions.length === 0) return 'INVALID_STATUS'
      const { optionIndex } = action
      const isOffered = optionIndex === null || state.rewardOptions[optionIndex] !== undefined
      return isOffered ? null : 'INVALID_REWARD'
    }

    case 'buyItem': {
      if (!state.shop) return 'INVALID_STATUS'
      const item = state.shop.items[action.itemIndex]
      if (!item || item.sold) return 'INVALID_ITEM'
      return item.price > state.money ? 'NOT_ENOUGH_MONEY' : null
    }

    case 'acceptContract': {
      if (!state.contractOffers.includes(action.definitionId)) return 'INVALID_CONTRACT'
      const { stake } = getContractDefinition(state.config, action.definitionId)
      return stake > state.money ? 'NOT_ENOUGH_MONEY' : null
    }

    case 'rerollShop':
      if (!state.shop) return 'INVALID_STATUS'
      return state.shop.rerollPrice > state.money ? 'NOT_ENOUGH_MONEY' : null

    case 'removeCard':
      if (!state.shop) return 'INVALID_STATUS'
      if (!state.deck.some(({ id }) => id === action.cardId)) return 'CARD_NOT_IN_DECK'
      if (state.deck.length <= state.config.shop.minDeckSize) return 'DECK_TOO_SMALL'
      return state.shop.removalPrice > state.money ? 'NOT_ENOUGH_MONEY' : null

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
      if (state.status !== 'playing') return 'INVALID_STATUS'
      if (action.type === 'playHand' && state.playsRemaining <= 0) return 'NO_PLAYS_REMAINING'
      if (action.type === 'discardHand' && state.discardsRemaining <= 0) {
        return 'NO_DISCARDS_REMAINING'
      }
      return findSelectionError(state, cardIds)
    }

    case 'sacrificeHand': {
      const { cardIds, evolvedCardIds, evolutionId } = action
      const error = findSacrificeError(state, cardIds)
      if (error) return error
      const { eligibleCardIds, evolveCount } = evaluateSacrifice(state, cardIds)
      const isValid =
        state.config.evolutionDefinitions.some(({ id }) => id === evolutionId) &&
        evolvedCardIds.length === evolveCount &&
        new Set(evolvedCardIds).size === evolveCount &&
        evolvedCardIds.every((id) => eligibleCardIds.includes(id))
      return isValid ? null : 'INVALID_EVOLUTION'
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
      targetScore: 0,
      opponent: null,
      nextOpponentId: null,
      playsRemaining: 0,
      discardsRemaining: 0,
      sacrificesRemaining: 0,
      lastHandType: null,
      deck: createDeck(config),
      nextCardIndex: config.deck.length,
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
      money: 0,
      shop: null,
      contractOffers: [],
      contract: null,
      rng: {
        shuffle: createRngState(seed, 'shuffle'),
        reward: createRngState(seed, 'reward'),
        shop: createRngState(seed, 'shop'),
        contract: createRngState(seed, 'contract'),
        opponent: createRngState(seed, 'opponent'),
      },
    },
    events: [{ type: 'RUN_STARTED', runId, seed }],
  }
  chooseNextOpponent(turn.state, 1)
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
    case 'sacrificeHand':
      sacrificeHand(turn, action)
      break
    case 'reorderModifiers':
      reorderModifiers(turn, action.modifierIds)
      break
    case 'chooseReward':
      chooseReward(turn, action.optionIndex)
      break
    case 'buyItem':
      buyItem(turn, action.itemIndex)
      break
    case 'rerollShop':
      rerollShop(turn)
      break
    case 'removeCard':
      removeCard(turn, action.cardId)
      break
    case 'acceptContract':
      acceptContract(turn, action.definitionId)
      break
    case 'continueRun':
      continueRun(turn)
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

/** Returns what a sacrifice of these cards allows, or the reason it is not possible. */
export function previewSacrifice(
  state: GameState,
  cardIds: string[],
): SacrificePreview | ActionError {
  return findSacrificeError(state, cardIds) ?? evaluateSacrifice(state, cardIds)
}
