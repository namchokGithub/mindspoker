import type { ModifierDefinition } from '@/engine'

/** Temporary examples that exercise every trigger. The default run does not use them. */
export const exampleModifiers: ModifierDefinition[] = [
  {
    id: 'heart-boost',
    ruleChanges: [],
    retriggers: [],
    effects: [
      {
        trigger: 'cardScored',
        conditions: [{ type: 'cardSuit', suits: ['hearts'] }],
        operations: [{ type: 'addMultiplier', amount: 2 }],
      },
    ],
  },
  {
    id: 'pair-double',
    ruleChanges: [],
    retriggers: [],
    effects: [
      {
        trigger: 'handScored',
        conditions: [{ type: 'handType', handTypes: ['pair'] }],
        operations: [{ type: 'timesMultiplier', amount: 2 }],
      },
    ],
  },
  {
    id: 'full-discard',
    ruleChanges: [],
    retriggers: [],
    effects: [
      {
        trigger: 'cardsDiscarded',
        conditions: [{ type: 'cardCount', min: 5 }],
        operations: [{ type: 'drawCards', count: 1 }],
      },
    ],
  },
  {
    id: 'big-draw',
    ruleChanges: [],
    retriggers: [],
    effects: [
      {
        trigger: 'cardsDrawn',
        conditions: [{ type: 'cardCount', min: 5 }],
        operations: [{ type: 'addCounter', counter: 'draws', amount: 1 }],
      },
      {
        trigger: 'handScored',
        conditions: [],
        operations: [{ type: 'addChips', amount: { counter: 'draws', times: 5 } }],
      },
    ],
  },
  {
    id: 'round-growth',
    ruleChanges: [],
    retriggers: [],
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
    id: 'four-flush',
    ruleChanges: [{ rule: 'flushSize', operation: 'set', value: 4 }],
    retriggers: [],
    effects: [],
  },
  {
    id: 'heart-echo',
    ruleChanges: [],
    retriggers: [{ conditions: [{ type: 'cardSuit', suits: ['hearts'] }], count: 1 }],
    effects: [],
  },
]
