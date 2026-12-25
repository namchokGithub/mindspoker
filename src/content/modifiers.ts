import type { Effect, ModifierDefinition } from '@/engine'

export interface Modifier extends ModifierDefinition {
  name: string
  description: string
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
    name: 'Heart Boost',
    description: 'Each scoring heart gives +2 multiplier.',
    effects: [
      onScoredCard({ type: 'cardSuit', suits: ['hearts'] }, { type: 'addMultiplier', amount: 2 }),
    ],
  },
  {
    ...defaults,
    id: 'pair-double',
    name: 'Pair Power',
    description: 'A Pair gives ×2 multiplier.',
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
    name: 'Full Discard',
    description: 'Discarding 5 cards draws 2 extra cards.',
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
    name: 'Big Draw',
    description:
      'Every hand gives +15 chips for each time you have drawn 5 or more cards at once, including the start of a round.',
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
    name: 'Round Growth',
    description: 'Every hand gives +1 multiplier for each round finished with this modifier.',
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
    name: 'Four Flush',
    description: 'A Flush needs only 4 cards.',
    ruleChanges: [{ rule: 'flushSize', operation: 'set', value: 4 }],
  },
  {
    ...defaults,
    id: 'heart-echo',
    name: 'Heart Echo',
    description: 'Each scoring heart is scored one more time.',
    retriggers: [{ conditions: [{ type: 'cardSuit', suits: ['hearts'] }], count: 1 }],
  },
  {
    ...defaults,
    id: 'short-straight',
    name: 'Short Straight',
    description: 'A Straight needs only 4 cards.',
    ruleChanges: [{ rule: 'straightSize', operation: 'set', value: 4 }],
  },
  {
    ...defaults,
    id: 'extra-card',
    name: 'Extra Card',
    description: 'Your hand size is 1 larger.',
    ruleChanges: [{ rule: 'handSize', operation: 'add', amount: 1 }],
  },
  {
    ...defaults,
    id: 'spade-edge',
    name: 'Spade Edge',
    description: 'Each scoring spade gives +15 chips.',
    effects: [
      onScoredCard({ type: 'cardSuit', suits: ['spades'] }, { type: 'addChips', amount: 15 }),
    ],
  },
  {
    ...defaults,
    id: 'court-cards',
    name: 'Court Cards',
    description: 'Each scoring J, Q, or K gives +10 chips.',
    effects: [
      onScoredCard({ type: 'cardRank', ranks: ['J', 'Q', 'K'] }, { type: 'addChips', amount: 10 }),
    ],
  },
  {
    ...defaults,
    id: 'double-up',
    name: 'Double Up',
    description: 'Two Pair and Three of a Kind give ×2 multiplier.',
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
