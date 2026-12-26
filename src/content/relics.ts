import type { GameConfig, ModifierDefinition } from '@/engine'

export const relicIds = [
  'royal-crown',
  'old-key',
  'merchants-coin',
  'lost-hourglass',
  'loaded-dice',
  'blood-chalice',
  'cursed-mirror',
  'last-candle',
] as const
export type RelicId = (typeof relicIds)[number]

/** Number of relics that one run can use. */
export const RELIC_SLOTS = 3

/** The name and description are in `src/i18n`. */
interface Relic {
  /** In coins of the profile. */
  price: number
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
}

export function isRelicId(id: string): id is RelicId {
  return (relicIds as readonly string[]).includes(id)
}

/**
 * Every relic is also a starting modifier, even without effects, so the run shows and saves it.
 * Relics are never in the reward pool.
 */
export function applyRelics(config: GameConfig, ids: readonly RelicId[]): GameConfig {
  return ids.reduce((current, id) => {
    const { effects = [], change } = relics[id]
    return {
      ...current,
      ...change?.(current),
      modifierDefinitions: [
        ...current.modifierDefinitions,
        { id, ruleChanges: [], retriggers: [], effects },
      ],
      startingModifierIds: [...current.startingModifierIds, id],
    }
  }, config)
}

export function getRelics({ startingModifierIds }: GameConfig): RelicId[] {
  return startingModifierIds.filter(isRelicId)
}
