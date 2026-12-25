import type { Effect, ModifierDefinition } from '@/engine'

export type ModifierId =
  | 'heart-boost'
  | 'pair-double'
  | 'full-discard'
  | 'big-draw'
  | 'round-growth'
  | 'four-flush'
  | 'heart-echo'
  | 'short-straight'
  | 'extra-card'
  | 'spade-edge'
  | 'court-cards'
  | 'double-up'

/** The name and description are in `src/i18n`. */
export interface Modifier extends ModifierDefinition {
  id: ModifierId
}

function onScoredCard(
  condition: Effect['conditions'][number],
  operation: Effect['operations'][number],
): Effect {
  return { trigger: 'cardScored', conditions: [condition], operations: [operation] }
}

const defaults = { ruleChanges: [], retriggers: [], effects: [] }

/** The order here is part of the reward shuffle, so add new modifiers to the end. */
export const modifiers: Modifier[] = [
  {
    ...defaults,
    id: 'heart-boost',
    effects: [
      onScoredCard({ type: 'cardSuit', suits: ['hearts'] }, { type: 'addMultiplier', amount: 2 }),
    ],
  },
  {
    ...defaults,
    id: 'pair-double',
    effects: [
      {
        trigger: 'handScored',
        conditions: [{ type: 'handType', handTypes: ['pair'] }],
        operations: [{ type: 'timesMultiplier', amount: 2 }],
      },
    ],
  },
  {
    ...defaults,
    id: 'full-discard',
    effects: [
      {
        trigger: 'cardsDiscarded',
        conditions: [{ type: 'cardCount', min: 5 }],
        operations: [{ type: 'drawCards', count: 2 }],
      },
    ],
  },
  {
    ...defaults,
    id: 'big-draw',
    effects: [
      {
        trigger: 'cardsDrawn',
        conditions: [{ type: 'cardCount', min: 5 }],
        operations: [{ type: 'addCounter', counter: 'draws', amount: 1 }],
      },
      {
        trigger: 'handScored',
        conditions: [],
        operations: [{ type: 'addChips', amount: { counter: 'draws', times: 15 } }],
      },
    ],
  },
  {
    ...defaults,
    id: 'round-growth',
    effects: [
      {
        trigger: 'roundEnded',
        conditions: [],
        operations: [{ type: 'addCounter', counter: 'rounds', amount: 1 }],
      },
      {
        trigger: 'handScored',
        conditions: [],
        operations: [{ type: 'addMultiplier', amount: { counter: 'rounds', times: 1 } }],
      },
    ],
  },
  {
    ...defaults,
    id: 'four-flush',
    ruleChanges: [{ rule: 'flushSize', operation: 'set', value: 4 }],
  },
  {
    ...defaults,
    id: 'heart-echo',
    retriggers: [{ conditions: [{ type: 'cardSuit', suits: ['hearts'] }], count: 1 }],
  },
  {
    ...defaults,
    id: 'short-straight',
    ruleChanges: [{ rule: 'straightSize', operation: 'set', value: 4 }],
  },
  {
    ...defaults,
    id: 'extra-card',
    ruleChanges: [{ rule: 'handSize', operation: 'add', amount: 1 }],
  },
  {
    ...defaults,
    id: 'spade-edge',
    effects: [
      onScoredCard({ type: 'cardSuit', suits: ['spades'] }, { type: 'addChips', amount: 15 }),
    ],
  },
  {
    ...defaults,
    id: 'court-cards',
    effects: [
      onScoredCard({ type: 'cardRank', ranks: ['J', 'Q', 'K'] }, { type: 'addChips', amount: 10 }),
    ],
  },
  {
    ...defaults,
    id: 'double-up',
    effects: [
      {
        trigger: 'handScored',
        conditions: [{ type: 'handType', handTypes: ['twoPair', 'threeOfAKind'] }],
        operations: [{ type: 'timesMultiplier', amount: 2 }],
      },
    ],
  },
]

export function getModifier(id: string): Modifier {
  const modifier = modifiers.find((item) => item.id === id)
  if (!modifier) throw new Error(`Unknown modifier: ${id}`)
  return modifier
}
