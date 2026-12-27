// Cards

export type Suit = 'spades' | 'hearts' | 'clubs' | 'diamonds'

export type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A'

export interface Card {
  /** Unique per card instance, because a deck may contain duplicates. */
  id: string
  rank: Rank
  suit: Suit
  /** Only present on special cards. */
  enhancementId?: string
  /** Only present on evolved cards. A card never has both this and an enhancement. */
  evolutionId?: string
}

// Poker hands

export type PokerHandType =
  | 'highCard'
  | 'pair'
  | 'twoPair'
  | 'threeOfAKind'
  | 'straight'
  | 'flush'
  | 'fullHouse'
  | 'fourOfAKind'
  | 'straightFlush'
  | 'royalStraightFlush'

/** Hands with their own level. A royal straight flush uses the straight flush level. */
export type LeveledHandType = Exclude<PokerHandType, 'royalStraightFlush'>

export interface HandEvaluation {
  handType: PokerHandType
  /** In selection order. */
  scoringCardIds: string[]
}

// Rules

export interface GameRules {
  handSize: number
  flushSize: number
  straightSize: number
  /** How many ranks may be missing inside a straight. */
  straightGaps: 0 | 1
  allPlayedCardsScore: boolean
}

export type RuleChange =
  | { rule: 'handSize'; operation: 'add'; amount: number }
  | { rule: 'flushSize' | 'straightSize'; operation: 'set'; value: 3 | 4 | 5 }
  | { rule: 'straightGaps'; operation: 'set'; value: 0 | 1 }
  | { rule: 'allPlayedCardsScore'; operation: 'set'; value: boolean }

// Modifiers

export type Condition =
  | { type: 'cardSuit'; suits: Suit[] }
  | { type: 'cardRank'; ranks: Rank[] }
  | { type: 'handType'; handTypes: PokerHandType[] }
  | { type: 'cardCount'; min: number }
  /** The previous hand played in this round had the same type. */
  | { type: 'repeatedHand' }

export type Amount = number | { counter: string; times: number }

export type Operation =
  | { type: 'addChips'; amount: Amount }
  | { type: 'addMultiplier'; amount: Amount }
  | { type: 'timesMultiplier'; amount: Amount }
  | { type: 'drawCards'; count: number }
  | { type: 'addCounter'; counter: string; amount: number }

export type ScoringOperationType = 'addChips' | 'addMultiplier' | 'timesMultiplier'

export type EffectTrigger =
  'cardsDrawn' | 'cardScored' | 'handScored' | 'cardsDiscarded' | 'roundEnded'

export interface Effect {
  trigger: EffectTrigger
  /** All conditions must pass. An empty list always passes. */
  conditions: Condition[]
  operations: Operation[]
}

export interface Retrigger {
  /** Only cardSuit, cardRank, and handType are allowed. */
  conditions: Condition[]
  count: number
}

export interface ModifierDefinition {
  id: string
  ruleChanges: RuleChange[]
  retriggers: Retrigger[]
  effects: Effect[]
}

export interface ModifierInstance {
  id: string
  definitionId: string
  counters: Record<string, number>
}

export type EffectSource =
  | { type: 'modifier'; modifierId: string }
  /** A special or evolved card that affects its own score. */
  | { type: 'card'; cardId: string }

// Special cards

export interface EnhancementDefinition {
  id: string
  /** Run each time the card scores, before the effects of modifiers. */
  operations: { type: ScoringOperationType; amount: number }[]
  /** Extra times the card scores. */
  retriggers: number
  /** Counts as every suit at once, for hands and for the conditions of modifiers. */
  anySuit: boolean
}

// Sacrifice and evolution

export type EvolutionDefinition =
  | {
      id: string
      trigger: 'cardScored'
      /** Run each time the card scores, before the effects of modifiers. */
      operations: { type: ScoringOperationType; amount: number }[]
      /** Only works when another scoring card has the same rank. */
      needsMatchingRank: boolean
    }
  | {
      id: string
      trigger: 'cardHeld'
      /** Run once when another hand is played, after its cards and before the effects of the hand. */
      operations: { type: ScoringOperationType; amount: number }[]
    }
  | {
      id: string
      trigger: 'cardDiscarded'
      /** Earned each time the card is discarded. */
      money: number
    }

/** What a sacrifice of the selected cards would do. */
export interface SacrificePreview {
  handType: PokerHandType
  /** Scoring cards that are not special and have not evolved, in selection order. */
  eligibleCardIds: string[]
  /** The exact number of eligible cards that must evolve. */
  evolveCount: number
}

// Contracts

/** Values of the current round. A sacrifice also uses a play. */
export type ContractStat =
  | 'playsUsed'
  | 'playsLeft'
  | 'discardsUsed'
  | 'sacrificesUsed'
  /** The score as a percentage of the target. */
  | 'scorePercent'

export interface ContractDefinition {
  id: string
  /** Paid when the contract is accepted. */
  stake: number
  /** Received when the contract is completed, including the stake. */
  payout: number
  /** Must be true when the round is won. */
  condition: { stat: ContractStat; comparison: 'atLeast' | 'atMost'; value: number }
}

export interface Contract {
  definitionId: string
  /** An active contract belongs to the current round, or to the next one after a round is won. */
  status: 'active' | 'completed' | 'failed'
}

// Opponents

export interface OpponentDefinition {
  id: string
  /** A revealed card that matches raises the target. */
  raisedBy: Extract<Condition, { type: 'cardSuit' | 'cardRank' }>
  /** Added for each matching card, as a percentage of the first target of the round. */
  raisePercent: number
  /** Earned by winning the round. */
  money: number
}

export interface OpponentState {
  definitionId: string
  /** Index 0 is revealed next. The player must not see these cards. */
  hiddenCards: { rank: Rank; suit: Suit }[]
  revealedCards: { rank: Rank; suit: Suit; isRaise: boolean }[]
}

// Rewards

export type Reward =
  | { type: 'modifier'; definitionId: string }
  | { type: 'handLevel'; handType: LeveledHandType }
  /** Adds a special card to the deck for the rest of the run. */
  | { type: 'card'; rank: Rank; suit: Suit; enhancementId: string }

// Shop

export interface ShopItem {
  reward: Reward
  price: number
  sold: boolean
}

export interface Shop {
  /** Sold items keep their place until the next reroll. */
  items: ShopItem[]
  /** The cost of the next reroll. */
  rerollPrice: number
  /** The cost of removing the next card from the deck. */
  removalPrice: number
}

// Configuration

export interface GameConfig {
  /** May contain duplicates. */
  deck: { rank: Rank; suit: Suit }[]
  rules: GameRules
  minSelectedCards: number
  maxSelectedCards: number
  playsPerRound: number
  discardsPerRound: number
  rankChips: Record<Rank, number>
  /** Base values at level 1. */
  pokerHands: Record<PokerHandType, ScoreValue>
  /** Added to the base values for each level above 1. */
  handLevelGains: Record<LeveledHandType, ScoreValue>
  /** One of the opponents is chosen at random. A round without them has no opponent. */
  rounds: { targetScore: number; opponentIds?: string[] }[]
  /** Multiplies the target of each round after the last one. Null turns endless mode off. */
  endlessGrowth: number | null
  opponentDefinitions: OpponentDefinition[]
  /** In endless mode, every round divisible by this has any opponent. Zero means none. */
  endlessOpponentInterval: number
  modifierDefinitions: ModifierDefinition[]
  /** Definition IDs. May contain duplicates. */
  startingModifierIds: string[]
  /** Used by rewards and the shop. Owned modifiers are left out. */
  rewardPool: Exclude<Reward, { type: 'card' }>[]
  enhancementDefinitions: EnhancementDefinition[]
  /** Enhancement IDs of the special cards in the shop. Their rank and suit are random. */
  cardPool: string[]
  /** Number of rewards offered after each round except the last. */
  rewardChoices: number
  /** Money earned for winning a round, except the last. */
  roundMoney: number
  /** Extra money for each play left. */
  moneyPerPlayLeft: number
  /** The shop stays closed when it has nothing to sell. */
  shop: {
    /** Number of items from rewardPool. */
    size: number
    /** Number of special cards. */
    cardSize: number
    cardPrice: number
    modifierPrice: number
    handLevelPrice: number
    rerollPrice: number
    /** Added after each reroll in the same shop. */
    rerollPriceIncrease: number
    removalPrice: number
    /** Added after each removed card in the same shop. */
    removalPriceIncrease: number
    /** Cards can only be removed while the deck has more cards than this. */
    minDeckSize: number
  }
  /** Zero turns sacrifices off. */
  sacrificesPerRound: number
  /** Number of cards that evolve when each hand is sacrificed. Zero means it cannot be sacrificed. */
  sacrificeEvolutions: Record<PokerHandType, number>
  evolutionDefinitions: EvolutionDefinition[]
  contractDefinitions: ContractDefinition[]
  /** Number of contracts offered before a round, except the first and the last. */
  contractChoices: number
  maxEffectDrawsPerAction: number
}

// Scoring

export interface ScoreValue {
  chips: number
  multiplier: number
}

export type ScoringStep = { before: ScoreValue; after: ScoreValue } & (
  | { type: 'base' }
  | { type: 'card'; cardId: string; pass: number }
  | { type: 'retrigger'; cardId: string; pass: number; source: EffectSource }
  | {
      type: 'effect'
      source: EffectSource
      /** Only present for cardScored effects. */
      card?: { cardId: string; pass: number }
      operation: ScoringOperationType
      amount: number
    }
)

export interface ScoringResult {
  handType: PokerHandType
  /** The level used for this score. */
  handLevel: number
  scoringCardIds: string[]
  steps: ScoringStep[]
  totalChips: number
  multiplier: number
  finalScore: number
}

export interface ScoreOutcome {
  result: ScoringResult
  /** Modifiers with their counters after scoring. */
  modifiers: ModifierInstance[]
  events: GameEvent[]
}

// Game state

/** Four unsigned 32-bit integers used by sfc32. */
export type RngState = [number, number, number, number]

export type GameStatus = 'playing' | 'roundWon' | 'runWon' | 'runLost'

export interface GameState {
  schemaVersion: number
  runId: string
  seed: string
  config: GameConfig

  status: GameStatus
  /** Starts at 1. */
  round: number

  score: number
  /** The score that wins the current round. An opponent can raise it. */
  targetScore: number
  /** The opponent of the current round. It stays until the next round starts. */
  opponent: OpponentState | null
  /** Known after a round is won, so the player can prepare. */
  nextOpponentId: string | null
  playsRemaining: number
  discardsRemaining: number
  sacrificesRemaining: number
  /** The last hand played in this round. Discards and sacrifices do not change it. */
  lastHandType: PokerHandType | null

  deck: Card[]
  /** Gives the ID of the next new card, so the ID of a removed card is never used again. */
  nextCardIndex: number
  /** Index 0 is drawn next. */
  drawPile: string[]
  hand: string[]
  playedPile: string[]
  discardPile: string[]

  modifiers: ModifierInstance[]
  /** Every hand starts at level 1. */
  handLevels: Record<LeveledHandType, number>
  /** Rewards waiting for a choice. Empty when there is nothing to choose. */
  rewardOptions: Reward[]
  money: number
  /** Open between the reward choice and the next round. */
  shop: Shop | null
  /** Definition IDs that can be accepted for the next round. */
  contractOffers: string[]
  /** The accepted contract. It keeps its result until the next round starts. */
  contract: Contract | null
  rng: {
    shuffle: RngState
    reward: RngState
    shop: RngState
    contract: RngState
    opponent: RngState
  }
}

// Actions

export type GameAction =
  | { type: 'playHand'; cardIds: string[] }
  | { type: 'discardHand'; cardIds: string[] }
  /** Uses a play to evolve cards instead of scoring. The evolved cards stay in the hand. */
  | {
      type: 'sacrificeHand'
      cardIds: string[]
      evolvedCardIds: string[]
      evolutionId: string
    }
  | { type: 'reorderModifiers'; modifierIds: string[] }
  /** An index in rewardOptions. Null skips the reward. */
  | { type: 'chooseReward'; optionIndex: number | null }
  /** An index in shop.items. */
  | { type: 'buyItem'; itemIndex: number }
  | { type: 'rerollShop' }
  /** Removes a card from the deck for the rest of the run. */
  | { type: 'removeCard'; cardId: string }
  /** Pays the stake. Only one contract can be accepted for a round. */
  | { type: 'acceptContract'; definitionId: string }
  | { type: 'nextRound' }
  /** Keeps playing after the run is won, until a round is lost. */
  | { type: 'continueRun' }

export type ActionError =
  | 'INVALID_STATUS'
  | 'INVALID_CARD_COUNT'
  | 'DUPLICATE_CARD'
  | 'CARD_NOT_IN_HAND'
  | 'NO_PLAYS_REMAINING'
  | 'NO_DISCARDS_REMAINING'
  | 'NO_SACRIFICES_REMAINING'
  /** The last play of a round must score. */
  | 'LAST_PLAY'
  /** The hand type gives no evolution, or every scoring card is special or evolved. */
  | 'HAND_CANNOT_EVOLVE'
  | 'INVALID_EVOLUTION'
  | 'INVALID_MODIFIER_ORDER'
  | 'INVALID_REWARD'
  | 'REWARD_PENDING'
  | 'INVALID_ITEM'
  | 'INVALID_CONTRACT'
  | 'NOT_ENOUGH_MONEY'
  | 'CARD_NOT_IN_DECK'
  | 'DECK_TOO_SMALL'

export type ActionResult =
  { ok: true; state: GameState; events: GameEvent[] } | { ok: false; error: ActionError }

// Events

export type GameEvent =
  | { type: 'RUN_STARTED'; runId: string; seed: string }
  | { type: 'ROUND_STARTED'; round: number; targetScore: number }
  | { type: 'CARDS_DRAWN'; cardIds: string[]; reason: 'roundStart' | 'refill' | 'effect' }
  | { type: 'HAND_PLAYED'; cardIds: string[]; result: ScoringResult; roundScore: number }
  | { type: 'CARDS_DISCARDED'; cardIds: string[] }
  | {
      type: 'HAND_SACRIFICED'
      cardIds: string[]
      handType: PokerHandType
      evolvedCardIds: string[]
      evolutionId: string
    }
  | { type: 'MODIFIERS_REORDERED'; modifierIds: string[] }
  | {
      type: 'EFFECT_TRIGGERED'
      source: EffectSource
      trigger: EffectTrigger
      outcome:
        | { type: 'addCounter'; counter: string; /** After the change. */ value: number }
        | { type: 'drawCards'; cardIds: string[] }
        | { type: 'addMoney'; amount: number }
    }
  | { type: 'EFFECT_LIMIT_REACHED'; source: EffectSource }
  /** After a play or a sacrifice that did not win the round. */
  | {
      type: 'OPPONENT_REVEALED'
      definitionId: string
      card: OpponentState['revealedCards'][number]
      /** After the change. */
      targetScore: number
    }
  /** The number of cards that raised the target. */
  | { type: 'OPPONENT_BEATEN'; definitionId: string; raises: number; money: number }
  | { type: 'ROUND_WON'; round: number; score: number }
  | { type: 'REWARD_OFFERED'; options: Reward[] }
  | { type: 'REWARD_CHOSEN'; reward: Reward | null }
  | { type: 'MONEY_EARNED'; amount: number }
  | { type: 'SHOP_OPENED'; items: ShopItem[] }
  | { type: 'ITEM_BOUGHT'; reward: Reward; price: number }
  | { type: 'SHOP_REROLLED'; items: ShopItem[]; price: number }
  | { type: 'CARD_REMOVED'; card: Card; price: number }
  | { type: 'CONTRACTS_OFFERED'; definitionIds: string[] }
  | { type: 'CONTRACT_ACCEPTED'; definitionId: string; stake: number }
  | { type: 'CONTRACT_COMPLETED'; definitionId: string; payout: number }
  | { type: 'CONTRACT_FAILED'; definitionId: string; stake: number }
  | { type: 'RUN_WON' }
  | { type: 'RUN_CONTINUED' }
  | { type: 'RUN_LOST'; round: number; score: number }

// Replay

export interface ReplayRecord {
  engineVersion: number
  runId: string
  seed: string
  config: GameConfig
  /** Successful actions only, in order. */
  actions: GameAction[]
}
