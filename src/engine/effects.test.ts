import { describe, expect, it } from 'vitest'

import { createDefaultConfig, validateConfig } from './config'
import { previewHand, startRun } from './game'
import { getActiveRules } from './rules'
import { act, createState } from './testing'
import type { Effect, GameConfig, ModifierDefinition, GameState } from './types'

function modifier(id: string, parts: Partial<ModifierDefinition>): ModifierDefinition {
  return { id, ruleChanges: [], retriggers: [], effects: [], ...parts }
}

function withModifiers(...modifierDefinitions: ModifierDefinition[]): Partial<GameConfig> {
  return { modifierDefinitions, startingModifierIds: modifierDefinitions.map(({ id }) => id) }
}

const onHand = (operation: Effect['operations'][number]): Partial<ModifierDefinition> => ({
  effects: [{ trigger: 'handScored', conditions: [], operations: [operation] }],
})

const add4 = modifier('add', onHand({ type: 'addMultiplier', amount: 4 }))
const double = modifier('double', onHand({ type: 'timesMultiplier', amount: 2 }))

describe('scoring order', () => {
  it('runs modifiers from left to right, and reordering changes the score', () => {
    // King high: 15 chips with a multiplier of 1.
    const state = createState('KS', { config: withModifiers(add4, double) })
    expect(previewHand(state, ['card-0'])?.multiplier).toBe((1 + 4) * 2)

    const reordered = act(state, {
      type: 'reorderModifiers',
      modifierIds: ['modifier-1', 'modifier-0'],
    })
    expect(previewHand(reordered.state, ['card-0'])?.multiplier).toBe(1 * 2 + 4)
    expect(reordered.events).toEqual([
      { type: 'MODIFIERS_REORDERED', modifierIds: ['modifier-1', 'modifier-0'] },
    ])
  })

  it('rejects an order that repeats a modifier', () => {
    const state = createState('KS', { config: withModifiers(add4, double) })

    expect(() =>
      act(state, { type: 'reorderModifiers', modifierIds: ['modifier-0', 'modifier-0'] }),
    ).toThrow('INVALID_MODIFIER_ORDER')
  })

  it('rounds the final score down', () => {
    const half = modifier('half', onHand({ type: 'timesMultiplier', amount: 1.5 }))
    const state = createState('KS', { config: withModifiers(half) })

    expect(previewHand(state, ['card-0'])?.finalScore).toBe(22)
  })

  it('caps extreme scores at a safe integer', () => {
    const huge = modifier('huge', onHand({ type: 'timesMultiplier', amount: 1e300 }))
    const state = createState('KS', { config: withModifiers(huge, { ...huge, id: 'huge-2' }) })
    const next = act(state, { type: 'playHand', cardIds: ['card-0'] })

    expect(next.state.score).toBe(Number.MAX_SAFE_INTEGER)
    expect(JSON.parse(JSON.stringify(next))).toEqual(next)
  })
})

describe('counters', () => {
  it('are separate for two copies and apply to the next effect immediately', () => {
    const grow = modifier('grow', {
      effects: [
        {
          trigger: 'cardScored',
          conditions: [{ type: 'cardRank', ranks: ['K'] }],
          operations: [
            { type: 'addCounter', counter: 'kings', amount: 1 },
            { type: 'addChips', amount: { counter: 'kings', times: 10 } },
          ],
        },
      ],
    })
    const state = createState('KS KD', {
      config: { modifierDefinitions: [grow], startingModifierIds: ['grow', 'grow'] },
    })
    const next = act(state, { type: 'playHand', cardIds: ['card-0', 'card-1'] })

    // Base 10, two kings, and two copies that each add 10 and then 20.
    expect(next.events[0]).toMatchObject({ result: { totalChips: 10 + 20 + 2 * (10 + 20) } })
    expect(next.state.modifiers.map(({ counters }) => counters)).toEqual([
      { kings: 2 },
      { kings: 2 },
    ])
    expect(next.events.filter(({ type }) => type === 'EFFECT_TRIGGERED')).toHaveLength(4)
  })

  it('do not change when a hand is previewed', () => {
    const count = modifier('count', onHand({ type: 'addCounter', counter: 'hands', amount: 1 }))
    const state = createState('KS', { config: withModifiers(count) })
    previewHand(state, ['card-0'])

    expect(state.modifiers[0].counters).toEqual({})
  })
})

describe('retriggers', () => {
  it('add passes from every modifier and identify each source', () => {
    const echo = (id: string, count: number) =>
      modifier(id, { retriggers: [{ conditions: [], count }] })
    const state = createState('KS', { config: withModifiers(echo('a', 1), echo('b', 2)) })
    const result = previewHand(state, ['card-0'])!

    expect(result.totalChips).toBe(5 + 10 * 4)
    expect(
      result.steps.flatMap((step) => (step.type === 'retrigger' ? [[step.pass, step.source]] : [])),
    ).toEqual([
      [2, { type: 'modifier', modifierId: 'modifier-0' }],
      [3, { type: 'modifier', modifierId: 'modifier-1' }],
      [4, { type: 'modifier', modifierId: 'modifier-1' }],
    ])
  })
})

describe('rule changes', () => {
  it('use the rightmost value and add hand size', () => {
    const state = createState('KS', {
      config: withModifiers(
        modifier('a', {
          ruleChanges: [
            { rule: 'flushSize', operation: 'set', value: 3 },
            { rule: 'handSize', operation: 'add', amount: 1 },
          ],
        }),
        modifier('b', {
          ruleChanges: [
            { rule: 'flushSize', operation: 'set', value: 4 },
            { rule: 'handSize', operation: 'add', amount: 2 },
            { rule: 'allPlayedCardsScore', operation: 'set', value: true },
          ],
        }),
      ),
    })

    expect(getActiveRules(state)).toEqual({
      handSize: 11,
      flushSize: 4,
      straightSize: 5,
      straightGaps: 0,
      allPlayedCardsScore: true,
    })
    expect(getActiveRules({ ...state, modifiers: [] })).toEqual(createDefaultConfig().rules)
  })

  it('deal a larger first hand', () => {
    const larger = modifier('larger', {
      ruleChanges: [{ rule: 'handSize', operation: 'add', amount: 2 }],
    })
    const config = { ...createDefaultConfig(), ...withModifiers(larger) }

    expect(startRun({ runId: 'r', seed: 's', config }).state.hand).toHaveLength(10)
  })
})

describe('draw effects', () => {
  const drawOnDraw = modifier('loop', {
    effects: [
      {
        trigger: 'cardsDrawn',
        conditions: [],
        operations: [{ type: 'drawCards', count: 1 }],
      },
    ],
  })

  it('stop at the limit when they trigger themselves', () => {
    const config = { ...createDefaultConfig(), ...withModifiers(drawOnDraw) }
    const { state, events } = startRun({ runId: 'r', seed: 's', config })

    expect(state.hand).toHaveLength(8 + 20)
    expect(events.filter(({ type }) => type === 'EFFECT_LIMIT_REACHED')).toHaveLength(1)
  })

  it('stop when the draw pile is empty', () => {
    const config = {
      ...createDefaultConfig(),
      ...withModifiers(drawOnDraw),
      deck: createDefaultConfig().deck.slice(0, 10),
    }
    const { state, events } = startRun({ runId: 'r', seed: 's', config })

    expect(state.hand).toHaveLength(10)
    expect(events.some(({ type }) => type === 'EFFECT_LIMIT_REACHED')).toBe(false)
  })

  it('run in the order they were triggered: discard, refill, then effect draws', () => {
    const log = modifier('log', {
      effects: [
        {
          trigger: 'cardsDiscarded',
          conditions: [],
          operations: [{ type: 'drawCards', count: 2 }],
        },
        {
          trigger: 'cardsDrawn',
          conditions: [],
          operations: [{ type: 'addCounter', counter: 'any', amount: 1 }],
        },
        {
          trigger: 'cardsDrawn',
          conditions: [{ type: 'cardCount', min: 2 }],
          operations: [{ type: 'addCounter', counter: 'large', amount: 1 }],
        },
      ],
    })
    const state = createState('2S 3S 4S 5S 6S 7S 8S 9S', {
      drawPile: '2H 3H 4H 5H',
      config: withModifiers(log),
    })
    const next = act(state, { type: 'discardHand', cardIds: ['card-0'] })

    expect(next.state.hand).toHaveLength(10)
    expect(
      next.events.map((event) =>
        event.type === 'EFFECT_TRIGGERED'
          ? `${event.trigger}:${event.outcome.type === 'addCounter' ? event.outcome.counter : 'draw'}`
          : event.type === 'CARDS_DRAWN'
            ? `${event.reason}:${event.cardIds.length}`
            : event.type,
      ),
    ).toEqual([
      'CARDS_DISCARDED',
      'refill:1',
      'cardsDiscarded:draw',
      'effect:2',
      'cardsDrawn:any',
      'cardsDrawn:any',
      'cardsDrawn:large',
    ])
    // The hand is already above its size, so the next refill draws nothing.
    const after = act(next.state, { type: 'playHand', cardIds: ['card-1'] })
    expect(after.state.hand).toHaveLength(9)
  })
})

describe('roundEnded', () => {
  const count = modifier('count', {
    effects: [
      {
        trigger: 'roundEnded',
        conditions: [],
        operations: [{ type: 'addCounter', counter: 'rounds', amount: 1 }],
      },
    ],
  })

  it.each([
    ['roundWon', { score: 190 }, ['HAND_PLAYED', 'ROUND_WON', 'EFFECT_TRIGGERED']],
    ['runLost', { playsRemaining: 1 }, ['HAND_PLAYED', 'EFFECT_TRIGGERED', 'RUN_LOST']],
    [
      'runWon',
      { round: 6, score: 990 },
      ['HAND_PLAYED', 'ROUND_WON', 'EFFECT_TRIGGERED', 'RUN_WON'],
    ],
  ])('runs once for %s', (status, changes, types) => {
    const state = createState('KS', { config: withModifiers(count), state: changes })
    const next = act(state, { type: 'playHand', cardIds: ['card-0'] })

    expect(next.state.status).toBe(status)
    expect(next.state.modifiers[0].counters).toEqual({ rounds: 1 })
    expect(next.events.map(({ type }) => type)).toEqual(types)
  })
})

describe('modifier validation', () => {
  const effect = (parts: Partial<Effect>): Partial<ModifierDefinition> => ({
    effects: [{ trigger: 'handScored', conditions: [], operations: [], ...parts }],
  })

  it.each<[string, Partial<ModifierDefinition>]>([
    [
      'an operation the trigger does not support',
      effect({ operations: [{ type: 'drawCards', count: 1 }] }),
    ],
    [
      'a condition the trigger does not support',
      effect({ conditions: [{ type: 'cardSuit', suits: ['hearts'] }] }),
    ],
    ['a negative amount', effect({ operations: [{ type: 'addChips', amount: -1 }] })],
    [
      'a negative counter amount',
      effect({ operations: [{ type: 'addChips', amount: { counter: 'a', times: -1 } }] }),
    ],
    [
      'a retrigger that depends on card count',
      { retriggers: [{ conditions: [{ type: 'cardCount', min: 1 }], count: 1 }] },
    ],
    ['a retrigger count of zero', { retriggers: [{ conditions: [], count: 0 }] }],
    [
      'a hand size change of zero',
      { ruleChanges: [{ rule: 'handSize', operation: 'add', amount: 0 }] },
    ],
  ])('rejects %s', (_, parts) => {
    const config = { ...createDefaultConfig(), ...withModifiers(modifier('bad', parts)) }

    expect(() => validateConfig(config)).toThrow('Invalid config: bad.')
  })

  it('rejects repeated definitions and unknown starting modifiers', () => {
    const config = createDefaultConfig()

    expect(() => validateConfig({ ...config, modifierDefinitions: [add4, add4] })).toThrow('repeat')
    expect(() => validateConfig({ ...config, startingModifierIds: ['missing'] })).toThrow('missing')
  })
})

describe('a repeated hand', () => {
  const echo = modifier('echo', {
    effects: [
      {
        trigger: 'handScored',
        conditions: [{ type: 'repeatedHand' }],
        operations: [{ type: 'timesMultiplier', amount: 2 }],
      },
    ],
  })
  const create = (state: Partial<GameState> = {}) =>
    createState('KS KD 9H 9C 5S 3D', {
      drawPile: '2C 4D 6H 7S 8D',
      config: { ...withModifiers(echo), rounds: [{ targetScore: 9999 }, { targetScore: 9999 }] },
      state,
    })
  const kings = ['card-0', 'card-1']
  const nines = ['card-2', 'card-3']
  const getMultiplier = (state: GameState, cardIds: string[]) =>
    previewHand(state, cardIds)!.multiplier

  it('needs the same type as the last hand of the round', () => {
    const state = create()
    expect(getMultiplier(state, kings)).toBe(2)

    const next = act(state, { type: 'playHand', cardIds: kings }).state
    expect(next.lastHandType).toBe('pair')
    expect(getMultiplier(next, nines)).toBe(4)
    expect(getMultiplier(next, ['card-2'])).toBe(1)
    expect(state.lastHandType).toBeNull()
  })

  it('is not interrupted by a discard', () => {
    const played = act(create(), { type: 'playHand', cardIds: kings }).state
    const { state } = act(played, { type: 'discardHand', cardIds: ['card-4'] })
    expect(getMultiplier(state, nines)).toBe(4)
  })

  it('counts a royal straight flush as a straight flush', () => {
    const state = createState('10H JH QH KH AH', {
      config: withModifiers(echo),
      state: { lastHandType: 'straightFlush' },
    })
    const plain = { ...state, lastHandType: null }
    expect(getMultiplier(state, state.hand)).toBe(getMultiplier(plain, state.hand) * 2)
  })

  it('starts again in the next round', () => {
    const won = act(create({ score: 9998 }), { type: 'playHand', cardIds: kings }).state
    expect(act(won, { type: 'nextRound' }).state.lastHandType).toBeNull()
  })
})

it('lets a modifier allow a missing rank in a straight', () => {
  const gap = modifier('gap', {
    ruleChanges: [{ rule: 'straightGaps', operation: 'set', value: 1 }],
  })
  const hand = '5S 6D 8H 9C 10S'
  const getType = (config: Partial<GameConfig>) => {
    const state = createState(hand, { config })
    return previewHand(state, state.hand)!.handType
  }
  expect(getType(withModifiers(gap))).toBe('straight')
  expect(getType({})).toBe('highCard')
})
