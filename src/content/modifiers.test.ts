import { describe, expect, it } from 'vitest'

import { previewHand, startRun, type GameConfig } from '@/engine'
import { act, createState, playCheckedRun } from '@/engine/testing'

import { createGameConfig } from './game-config'
import { modifiers } from './modifiers'

const withModifiers = (...startingModifierIds: string[]): Partial<GameConfig> => ({
  modifierDefinitions: createGameConfig().modifierDefinitions,
  startingModifierIds,
})

function preview(hand: string, ...modifierIds: string[]) {
  const state = createState(hand, { config: withModifiers(...modifierIds) })
  return previewHand(state, state.hand)!
}

describe('modifiers', () => {
  it('heart-boost adds 2 multiplier for each scoring heart', () => {
    expect(preview('KH KS 7H', 'heart-boost').finalScore).toBe(30 * (2 + 2))
  })

  it('pair-double doubles the multiplier of a pair only', () => {
    expect(preview('KH KS', 'pair-double').finalScore).toBe(30 * 4)
    expect(preview('KH', 'pair-double').finalScore).toBe(15)
  })

  it('full-discard draws two more cards after discarding five', () => {
    const state = createState('2S 3S 4S 5S 6S 7S 8S 9S', {
      drawPile: '2H 3H 4H 5H 6H 7H 8H',
      config: withModifiers('full-discard'),
    })

    const five = act(state, { type: 'discardHand', cardIds: state.hand.slice(0, 5) })
    const four = act(state, { type: 'discardHand', cardIds: state.hand.slice(0, 4) })
    expect(five.state.hand).toHaveLength(10)
    expect(four.state.hand).toHaveLength(8)
  })

  it('big-draw adds 15 chips for each large draw', () => {
    const state = createState('2S 3D 4S 5S 7S 8S 9S KS', {
      drawPile: '2H 3H 4H 6H QH',
      config: withModifiers('big-draw'),
    })
    const { state: next } = act(state, { type: 'discardHand', cardIds: state.hand.slice(0, 5) })

    expect(previewHand(next, ['card-7'])?.finalScore).toBe(5 + 10 + 15)
  })

  it('round-growth adds 1 multiplier for each finished round', () => {
    const state = createState('KS KD', {
      config: withModifiers('round-growth'),
      state: { score: 190 },
    })
    const won = act(state, { type: 'playHand', cardIds: ['card-0'] })
    const { state: next } = act(won.state, { type: 'nextRound' })

    expect(previewHand(next, ['card-0'])?.multiplier).toBe(2)
  })

  it('four-flush allows a flush with four cards', () => {
    expect(preview('2S 5S 9S KS', 'four-flush').handType).toBe('flush')
    expect(preview('2S 5S 9S KS').handType).toBe('highCard')
  })

  it('heart-echo scores hearts twice, including their effects', () => {
    expect(preview('KH', 'heart-echo').finalScore).toBe(25)
    expect(preview('KH', 'heart-boost', 'heart-echo').finalScore).toBe(125)
    expect(preview('KH', 'heart-echo', 'heart-boost').finalScore).toBe(125)
  })

  it('short-straight allows a straight with four cards', () => {
    expect(preview('5S 6D 7H 8S', 'short-straight').handType).toBe('straight')
    expect(preview('5S 6D 7H 8S').handType).toBe('highCard')
  })

  it('extra-card deals nine cards', () => {
    const config = { ...createGameConfig(), startingModifierIds: ['extra-card'] }

    expect(startRun({ runId: 'r', seed: 's', config }).state.hand).toHaveLength(9)
  })

  it('spade-edge adds 15 chips for each scoring spade', () => {
    expect(preview('KS KD 2S', 'spade-edge').finalScore).toBe((30 + 15) * 2)
  })

  it('court-cards adds 10 chips for each scoring J, Q, or K', () => {
    expect(preview('KS KD QD', 'court-cards').finalScore).toBe((30 + 20) * 2)
    expect(preview('AS AD', 'court-cards').finalScore).toBe(32 * 2)
  })

  it('double-up doubles two pair and three of a kind only', () => {
    expect(preview('KS KD 2S 2D', 'double-up').finalScore).toBe((20 + 24) * 4)
    expect(preview('KS KD KH', 'double-up').finalScore).toBe((30 + 30) * 6)
    expect(preview('KS KD', 'double-up').finalScore).toBe(60)
  })

  it('heart-boost works with pair-double', () => {
    expect(preview('KH KS', 'heart-boost', 'pair-double').finalScore).toBe(240)
  })
})

describe('every pair of modifiers, in both orders', () => {
  const ids = modifiers.map(({ id }) => id)
  const pairs = ids.flatMap((first) => ids.map((second) => [first, second]))

  it.each(pairs)('%s and %s complete valid runs', (first, second) => {
    // Low targets let random play reach later rounds and the roundEnded effects.
    const config = {
      ...createGameConfig(),
      startingModifierIds: [first, second],
      rounds: [{ targetScore: 40 }, { targetScore: 60 }, { targetScore: 80 }],
    }
    for (const seed of ['pair-a', 'pair-b', 'pair-c']) playCheckedRun(seed, config)
  })
})
