import type {
  Amount,
  Condition,
  EffectTrigger,
  GameConfig,
  ModifierDefinition,
  Operation,
  Rank,
  Suit,
} from './types'

const SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs']
const RANKS: Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A']

const SCORING_OPERATIONS: Operation['type'][] = [
  'addChips',
  'addMultiplier',
  'timesMultiplier',
  'addCounter',
]
const CARD_OPERATIONS: Operation['type'][] = ['addChips', 'addMultiplier', 'timesMultiplier']
const CARD_CONDITIONS: Condition['type'][] = ['cardSuit', 'cardRank', 'handType']

/** The only conditions and operations that make sense for each trigger. */
const TRIGGER_SUPPORT: Record<
  EffectTrigger,
  { conditions: Condition['type'][]; operations: Operation['type'][] }
> = {
  cardsDrawn: { conditions: ['cardCount'], operations: ['drawCards', 'addCounter'] },
  cardScored: { conditions: CARD_CONDITIONS, operations: SCORING_OPERATIONS },
  handScored: {
    conditions: ['handType', 'cardCount', 'repeatedHand'],
    operations: SCORING_OPERATIONS,
  },
  cardsDiscarded: { conditions: ['cardCount'], operations: ['drawCards', 'addCounter'] },
  roundEnded: { conditions: [], operations: ['addCounter'] },
}

/** Returns a new object each time, so callers can adjust it safely. */
export function createDefaultConfig(): GameConfig {
  return {
    deck: SUITS.flatMap((suit) => RANKS.map((rank) => ({ rank, suit }))),
    rules: {
      handSize: 8,
      flushSize: 5,
      straightSize: 5,
      straightGaps: 0,
      allPlayedCardsScore: false,
    },
    minSelectedCards: 1,
    maxSelectedCards: 5,
    playsPerRound: 4,
    discardsPerRound: 4,
    rankChips: {
      '2': 2,
      '3': 3,
      '4': 4,
      '5': 5,
      '6': 6,
      '7': 7,
      '8': 8,
      '9': 9,
      '10': 10,
      J: 10,
      Q: 10,
      K: 10,
      A: 11,
    },
    pokerHands: {
      highCard: { chips: 5, multiplier: 1 },
      pair: { chips: 10, multiplier: 2 },
      twoPair: { chips: 20, multiplier: 2 },
      threeOfAKind: { chips: 30, multiplier: 3 },
      straight: { chips: 30, multiplier: 4 },
      flush: { chips: 35, multiplier: 4 },
      fullHouse: { chips: 40, multiplier: 4 },
      fourOfAKind: { chips: 60, multiplier: 7 },
      straightFlush: { chips: 100, multiplier: 8 },
      royalStraightFlush: { chips: 120, multiplier: 8 },
    },
    handLevelGains: {
      highCard: { chips: 10, multiplier: 2 },
      pair: { chips: 15, multiplier: 2 },
      twoPair: { chips: 20, multiplier: 2 },
      threeOfAKind: { chips: 20, multiplier: 3 },
      straight: { chips: 30, multiplier: 4 },
      flush: { chips: 15, multiplier: 3 },
      fullHouse: { chips: 25, multiplier: 3 },
      fourOfAKind: { chips: 40, multiplier: 4 },
      straightFlush: { chips: 40, multiplier: 5 },
    },
    rounds: [200, 300, 400, 550, 750, 1000].map((targetScore) => ({ targetScore })),
    endlessGrowth: null,
    opponentDefinitions: [],
    endlessOpponentInterval: 0,
    modifierDefinitions: [],
    startingModifierIds: [],
    rewardPool: [],
    enhancementDefinitions: [],
    cardPool: [],
    rewardChoices: 3,
    roundMoney: 0,
    moneyPerPlayLeft: 0,
    shop: {
      size: 0,
      cardSize: 0,
      cardPrice: 0,
      modifierPrice: 0,
      handLevelPrice: 0,
      rerollPrice: 0,
      rerollPriceIncrease: 0,
      removalPrice: 0,
      removalPriceIncrease: 0,
      minDeckSize: 52,
    },
    sacrificesPerRound: 0,
    sacrificeEvolutions: {
      highCard: 0,
      pair: 1,
      twoPair: 2,
      threeOfAKind: 2,
      straight: 3,
      flush: 3,
      fullHouse: 3,
      fourOfAKind: 3,
      straightFlush: 3,
      royalStraightFlush: 3,
    },
    evolutionDefinitions: [],
    contractDefinitions: [],
    contractChoices: 0,
    maxEffectDrawsPerAction: 20,
  }
}

function assertInteger(name: string, value: number, min: number, max = Number.MAX_SAFE_INTEGER) {
  if (!Number.isSafeInteger(value) || value < min || value > max) {
    throw new Error(`Invalid config: ${name} must be an integer from ${min} to ${max}`)
  }
}

function assertNonNegative(name: string, value: number) {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`Invalid config: ${name} must be a non-negative number`)
  }
}

function assertSupported(name: string, type: string, supported: string[]) {
  if (!supported.includes(type)) {
    throw new Error(`Invalid config: ${name} must not use ${type}`)
  }
}

function validateConditions(name: string, conditions: Condition[], supported: Condition['type'][]) {
  for (const condition of conditions) {
    assertSupported(name, condition.type, supported)
    if (condition.type === 'cardCount') assertInteger(`${name}.cardCount`, condition.min, 1)
  }
}

function validateAmount(name: string, amount: Amount) {
  assertNonNegative(name, typeof amount === 'number' ? amount : amount.times)
}

function validateModifier({ id, ruleChanges, retriggers, effects }: ModifierDefinition) {
  for (const change of ruleChanges) {
    if (change.rule === 'handSize') assertInteger(`${id}.handSize`, change.amount, 1)
    if (change.rule === 'straightGaps') assertInteger(`${id}.straightGaps`, change.value, 0, 1)
    if (change.rule === 'flushSize' || change.rule === 'straightSize') {
      assertInteger(`${id}.${change.rule}`, change.value, 3, 5)
    }
  }
  for (const { conditions, count } of retriggers) {
    validateConditions(`${id}.retriggers`, conditions, CARD_CONDITIONS)
    assertInteger(`${id}.retriggers.count`, count, 1)
  }
  for (const { trigger, conditions, operations } of effects) {
    const name = `${id}.${trigger}`
    const support = TRIGGER_SUPPORT[trigger]
    validateConditions(name, conditions, support.conditions)
    for (const operation of operations) {
      assertSupported(name, operation.type, support.operations)
      if (operation.type === 'drawCards') assertInteger(`${name}.drawCards`, operation.count, 1)
      else validateAmount(`${name}.${operation.type}`, operation.amount)
    }
  }
}

/** Throws when the configuration cannot produce a valid run. */
export function validateConfig(config: GameConfig): void {
  if (config.deck.length === 0) throw new Error('Invalid config: deck must not be empty')
  if (config.rounds.length === 0) throw new Error('Invalid config: rounds must not be empty')

  assertInteger('rules.handSize', config.rules.handSize, 1)
  assertInteger('rules.flushSize', config.rules.flushSize, 3, 5)
  assertInteger('rules.straightSize', config.rules.straightSize, 3, 5)
  assertInteger('rules.straightGaps', config.rules.straightGaps, 0, 1)
  assertInteger('maxSelectedCards', config.maxSelectedCards, 1, 5)
  assertInteger('minSelectedCards', config.minSelectedCards, 1, config.maxSelectedCards)
  assertInteger('playsPerRound', config.playsPerRound, 1)
  assertInteger('discardsPerRound', config.discardsPerRound, 0)
  assertInteger('sacrificesPerRound', config.sacrificesPerRound, 0)
  assertInteger('contractChoices', config.contractChoices, 0)
  assertInteger('maxEffectDrawsPerAction', config.maxEffectDrawsPerAction, 0)
  assertInteger('rewardChoices', config.rewardChoices, 0)
  assertInteger('roundMoney', config.roundMoney, 0)
  assertInteger('moneyPerPlayLeft', config.moneyPerPlayLeft, 0)
  for (const [name, value] of Object.entries(config.shop)) assertInteger(`shop.${name}`, value, 0)
  assertInteger('shop.minDeckSize', config.shop.minDeckSize, 1)

  for (const [rank, chips] of Object.entries(config.rankChips)) {
    assertNonNegative(`rankChips.${rank}`, chips)
  }
  for (const name of ['pokerHands', 'handLevelGains'] as const) {
    for (const [handType, { chips, multiplier }] of Object.entries(config[name])) {
      assertNonNegative(`${name}.${handType}.chips`, chips)
      assertNonNegative(`${name}.${handType}.multiplier`, multiplier)
    }
  }
  for (const [handType, count] of Object.entries(config.sacrificeEvolutions)) {
    assertInteger(`sacrificeEvolutions.${handType}`, count, 0, config.maxSelectedCards)
  }
  config.rounds.forEach(({ targetScore }, index) => {
    assertInteger(`rounds[${index}].targetScore`, targetScore, 1)
  })

  const { endlessGrowth } = config
  if (endlessGrowth !== null && !(Number.isFinite(endlessGrowth) && endlessGrowth > 1)) {
    throw new Error('Invalid config: endlessGrowth must be null or a number above 1')
  }

  const opponentIds = config.opponentDefinitions.map(({ id }) => id)
  if (new Set(opponentIds).size !== opponentIds.length) {
    throw new Error('Invalid config: opponentDefinitions must not repeat an ID')
  }
  for (const { id, raisedBy, raisePercent, money } of config.opponentDefinitions) {
    assertSupported(id, raisedBy.type, ['cardSuit', 'cardRank'])
    assertInteger(`${id}.raisePercent`, raisePercent, 1)
    assertInteger(`${id}.money`, money, 0)
  }
  assertInteger('endlessOpponentInterval', config.endlessOpponentInterval, 0)

  const definitionIds = config.modifierDefinitions.map(({ id }) => id)
  if (new Set(definitionIds).size !== definitionIds.length) {
    throw new Error('Invalid config: modifierDefinitions must not repeat an ID')
  }
  config.modifierDefinitions.forEach(validateModifier)
  const enhancementIds = config.enhancementDefinitions.map(({ id }) => id)
  if (new Set(enhancementIds).size !== enhancementIds.length) {
    throw new Error('Invalid config: enhancementDefinitions must not repeat an ID')
  }
  for (const { id, operations, retriggers } of config.enhancementDefinitions) {
    assertInteger(`${id}.retriggers`, retriggers, 0)
    for (const { type, amount } of operations) {
      assertSupported(id, type, CARD_OPERATIONS)
      assertNonNegative(`${id}.${type}`, amount)
    }
  }

  const evolutionIds = config.evolutionDefinitions.map(({ id }) => id)
  if (new Set(evolutionIds).size !== evolutionIds.length) {
    throw new Error('Invalid config: evolutionDefinitions must not repeat an ID')
  }
  if (config.sacrificesPerRound > 0 && evolutionIds.length === 0) {
    throw new Error('Invalid config: sacrifices need evolutionDefinitions')
  }
  for (const definition of config.evolutionDefinitions) {
    const { id } = definition
    if (definition.trigger === 'cardDiscarded') {
      assertInteger(`${id}.money`, definition.money, 1)
      continue
    }
    for (const { type, amount } of definition.operations) {
      assertSupported(id, type, CARD_OPERATIONS)
      assertNonNegative(`${id}.${type}`, amount)
    }
  }

  const contractIds = config.contractDefinitions.map(({ id }) => id)
  if (new Set(contractIds).size !== contractIds.length) {
    throw new Error('Invalid config: contractDefinitions must not repeat an ID')
  }
  for (const { id, stake, payout, condition } of config.contractDefinitions) {
    assertInteger(`${id}.stake`, stake, 1)
    assertInteger(`${id}.payout`, payout, stake + 1)
    assertInteger(`${id}.condition`, condition.value, 0)
  }

  const rewardModifierIds = config.rewardPool.flatMap((reward) =>
    reward.type === 'modifier' ? [reward.definitionId] : [],
  )
  const rewardHandTypes = config.rewardPool.flatMap((reward) =>
    reward.type === 'handLevel' ? [reward.handType] : [],
  )
  for (const [name, ids, knownIds] of [
    ['startingModifierIds', config.startingModifierIds, definitionIds],
    ['rewardPool', rewardModifierIds, definitionIds],
    ['rewardPool', rewardHandTypes, Object.keys(config.handLevelGains)],
    ['cardPool', config.cardPool, enhancementIds],
    ['rounds', config.rounds.flatMap((round) => round.opponentIds ?? []), opponentIds],
  ] as const) {
    for (const id of ids) {
      if (!knownIds.includes(id)) {
        throw new Error(`Invalid config: ${name} must not use unknown ID ${id}`)
      }
    }
  }
  for (const [name, ids] of [
    ['rewardPool', rewardModifierIds],
    ['rewardPool', rewardHandTypes],
    ['cardPool', config.cardPool],
  ] as const) {
    if (new Set<string>(ids).size !== ids.length) {
      throw new Error(`Invalid config: ${name} must not repeat an item`)
    }
  }
}
