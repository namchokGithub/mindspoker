import { describe, expect, it } from 'vitest'

import { scoreHand } from './score'
import { createState } from './testing'

describe('scoreHand without modifiers', () => {
  it.each([
    ['2S KD 9C 5H 3S', 15],
    ['KS KD 7C', 60],
    ['AS 2D 3C 4H 5S', 220],
    ['AS AD AC KH KS', 372],
    ['AS AD AC AH 2S', 728],
    ['10S JS QS KS AS', 1368],
  ])('%s scores %i', (hand, score) => {
    const state = createState(hand)

    expect(scoreHand(state, state.hand).result.finalScore).toBe(score)
  })

  it('reports the base and then each scoring card in selection order', () => {
    const state = createState('KS 7C KD')

    expect(scoreHand(state, ['card-2', 'card-1', 'card-0']).result).toEqual({
      handType: 'pair',
      handLevel: 1,
      scoringCardIds: ['card-2', 'card-0'],
      steps: [
        { type: 'base', before: { chips: 0, multiplier: 0 }, after: { chips: 10, multiplier: 2 } },
        {
          type: 'card',
          cardId: 'card-2',
          pass: 1,
          before: { chips: 10, multiplier: 2 },
          after: { chips: 20, multiplier: 2 },
        },
        {
          type: 'card',
          cardId: 'card-0',
          pass: 1,
          before: { chips: 20, multiplier: 2 },
          after: { chips: 30, multiplier: 2 },
        },
      ],
      totalChips: 30,
      multiplier: 2,
      finalScore: 60,
    })
  })
})
