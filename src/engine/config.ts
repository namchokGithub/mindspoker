import type { GameConfig, Rank, Suit } from './types'

const SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs']
const RANKS: Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A']

/** Returns a new object each time, so callers can adjust it safely. */
export function createDefaultConfig(): GameConfig {
  return {
    deck: SUITS.flatMap((suit) => RANKS.map((rank) => ({ rank, suit }))),
    rules: { handSize: 8, flushSize: 5, straightSize: 5, allPlayedCardsScore: false },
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
    rounds: [300, 400, 500, 600, 700, 800].map((targetScore) => ({ targetScore })),
    modifierDefinitions: [],
    startingModifierIds: [],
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

/** Throws when the configuration cannot produce a valid run. Modifiers are not checked yet. */
export function validateConfig(config: GameConfig): void {
  if (config.deck.length === 0) throw new Error('Invalid config: deck must not be empty')
  if (config.rounds.length === 0) throw new Error('Invalid config: rounds must not be empty')

  assertInteger('rules.handSize', config.rules.handSize, 1)
  assertInteger('rules.flushSize', config.rules.flushSize, 3, 5)
  assertInteger('rules.straightSize', config.rules.straightSize, 3, 5)
  assertInteger('maxSelectedCards', config.maxSelectedCards, 1, 5)
  assertInteger('minSelectedCards', config.minSelectedCards, 1, config.maxSelectedCards)
  assertInteger('playsPerRound', config.playsPerRound, 1)
  assertInteger('discardsPerRound', config.discardsPerRound, 0)
  assertInteger('maxEffectDrawsPerAction', config.maxEffectDrawsPerAction, 0)

  for (const [rank, chips] of Object.entries(config.rankChips)) {
    assertNonNegative(`rankChips.${rank}`, chips)
  }
  for (const [handType, { chips, multiplier }] of Object.entries(config.pokerHands)) {
    assertNonNegative(`pokerHands.${handType}.chips`, chips)
    assertNonNegative(`pokerHands.${handType}.multiplier`, multiplier)
  }
  config.rounds.forEach(({ targetScore }, index) => {
    assertInteger(`rounds[${index}].targetScore`, targetScore, 1)
  })
}
