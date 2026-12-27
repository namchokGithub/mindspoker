import type { ClassId } from '@/content/classes'
import type { GameConfig, ModifierDefinition } from '@/engine'

/** Changes to the configuration are applied in this order, so new relics go in a careful place. */
export const relicIds = [
  'royal-crown',
  'old-key',
  'merchants-coin',
  'lost-hourglass',
  'loaded-dice',
  'blood-chalice',
  'cursed-mirror',
  'last-candle',
  'broken-compass',
  'echo-crystal',
  'travelers-map',
  // After Loaded Dice, so it also doubles that bonus.
  'high-rollers-ring',
  'philosophers-stone',
  'war-table',
  'golden-ledger',
  'jesters-mask',
  'stopped-watch',
  'slimes-hat',
  'book-of-names',
] as const
export type RelicId = (typeof relicIds)[number]

/** Number of relics that one run can use. */
export const RELIC_SLOTS = 3

/** The name and description are in `src/i18n`. */
interface Relic {
  /** In coins of the profile. Zero for a relic that only a chapter of the story gives. */
  price: number
  /** Only works with this class. */
  classId?: ClassId
  ruleChanges?: ModifierDefinition['ruleChanges']
  effects?: ModifierDefinition['effects']
  /** Replaces these parts of the configuration, which may already have changes from a class. */
  change?: (config: GameConfig) => Partial<GameConfig>
}

export const relics: Record<RelicId, Relic> = {
  'royal-crown': {
    price: 20,
    effects: [
      {
        trigger: 'cardScored',
        conditions: [{ type: 'cardRank', ranks: ['J', 'Q', 'K'] }],
        operations: [{ type: 'addChips', amount: 5 }],
      },
    ],
  },
  'old-key': {
    price: 20,
    change: ({ shop }) => ({ shop: { ...shop, size: shop.size + 1 } }),
  },
  'merchants-coin': {
    price: 30,
    change: ({ roundMoney }) => ({ roundMoney: roundMoney + 2 }),
  },
  'lost-hourglass': {
    price: 40,
    change: ({ discardsPerRound }) => ({ discardsPerRound: discardsPerRound + 1 }),
  },
  'loaded-dice': {
    price: 30,
    change: ({ contractDefinitions }) => ({
      contractDefinitions: contractDefinitions.map((contract) => ({
        ...contract,
        payout: contract.payout + 3,
      })),
    }),
  },
  'blood-chalice': {
    price: 50,
    change: ({ sacrificesPerRound }) => ({ sacrificesPerRound: sacrificesPerRound + 1 }),
  },
  'cursed-mirror': {
    price: 40,
    effects: [
      {
        trigger: 'handScored',
        conditions: [],
        operations: [{ type: 'addMultiplier', amount: 3 }],
      },
    ],
    change: ({ rules }) => ({ rules: { ...rules, handSize: rules.handSize - 1 } }),
  },
  'last-candle': {
    price: 50,
    effects: [
      {
        trigger: 'handScored',
        conditions: [],
        operations: [{ type: 'timesMultiplier', amount: 1.5 }],
      },
    ],
    change: ({ playsPerRound }) => ({ playsPerRound: playsPerRound - 1 }),
  },
  'broken-compass': {
    price: 50,
    ruleChanges: [{ rule: 'straightGaps', operation: 'set', value: 1 }],
  },
  'echo-crystal': {
    price: 40,
    effects: [
      {
        trigger: 'handScored',
        conditions: [{ type: 'repeatedHand' }],
        operations: [{ type: 'timesMultiplier', amount: 1.5 }],
      },
    ],
  },
  'travelers-map': {
    price: 30,
    classId: 'wanderer',
    change: ({ rewardChoices }) => ({ rewardChoices: rewardChoices + 1 }),
  },
  'high-rollers-ring': {
    price: 30,
    classId: 'gambler',
    change: ({ contractDefinitions }) => ({
      contractDefinitions: contractDefinitions.map((contract) => ({
        ...contract,
        payout: contract.payout * 2,
      })),
    }),
  },
  'philosophers-stone': {
    price: 30,
    classId: 'alchemist',
    change: ({ sacrificeEvolutions }) => ({
      sacrificeEvolutions: { ...sacrificeEvolutions, highCard: 1 },
    }),
  },
  'war-table': {
    price: 30,
    classId: 'strategist',
    change: ({ moneyPerPlayLeft }) => ({ moneyPerPlayLeft: moneyPerPlayLeft + 2 }),
  },
  'golden-ledger': {
    price: 30,
    classId: 'merchant',
    change: ({ shop }) => ({ shop: { ...shop, rerollPrice: 0, rerollPriceIncrease: 3 } }),
  },
  'jesters-mask': {
    price: 30,
    classId: 'trickster',
    effects: [
      {
        trigger: 'handScored',
        conditions: [
          {
            type: 'handType',
            handTypes: ['straight', 'flush', 'straightFlush', 'royalStraightFlush'],
          },
        ],
        operations: [{ type: 'addMultiplier', amount: 3 }],
      },
    ],
  },
  'stopped-watch': {
    price: 0,
    change: ({ opponentDefinitions }) => ({
      opponentDefinitions: opponentDefinitions.map((opponent) => ({
        ...opponent,
        raisePercent: Math.ceil(opponent.raisePercent / 2),
      })),
    }),
  },
  'slimes-hat': {
    price: 0,
    change: ({ rules }) => ({ rules: { ...rules, handSize: rules.handSize + 1 } }),
  },
  'book-of-names': {
    price: 0,
    change: ({ sacrificeEvolutions, maxSelectedCards }) => ({
      // A hand that cannot be sacrificed stays that way.
      sacrificeEvolutions: Object.fromEntries(
        Object.entries(sacrificeEvolutions).map(([handType, count]) => [
          handType,
          count > 0 ? Math.min(count + 1, maxSelectedCards) : 0,
        ]),
      ) as GameConfig['sacrificeEvolutions'],
    }),
  },
}

export function isRelicId(id: string): id is RelicId {
  return (relicIds as readonly string[]).includes(id)
}

/**
 * Every relic is also a starting modifier, even without effects, so the run shows and saves it.
 * Relics are never in the reward pool. The order of the IDs only decides the order of the modifiers.
 */
export function applyRelics(config: GameConfig, ids: readonly RelicId[]): GameConfig {
  const changed = relicIds
    .filter((id) => ids.includes(id))
    .reduce((current, id) => ({ ...current, ...relics[id].change?.(current) }), config)
  return {
    ...changed,
    modifierDefinitions: [
      ...changed.modifierDefinitions,
      ...ids.map((id) => {
        const { ruleChanges = [], effects = [] } = relics[id]
        return { id, ruleChanges, retriggers: [], effects }
      }),
    ],
    startingModifierIds: [...changed.startingModifierIds, ...ids],
  }
}

/** Cannot be bought. */
export function isStoryRelic(id: RelicId): boolean {
  return relics[id].price === 0
}

export function worksWithClass(id: RelicId, classId: ClassId): boolean {
  return (relics[id].classId ?? classId) === classId
}

export function getRelics({ startingModifierIds }: GameConfig): RelicId[] {
  return startingModifierIds.filter(isRelicId)
}
