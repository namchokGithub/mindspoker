import { describe, expect, it } from 'vitest'

import { createDefaultConfig } from './config'
import { evaluateHand } from './evaluate-hand'
import { parseCards } from './testing'
import type { GameRules, PokerHandType } from './types'

/** Returns the hand type and the positions of the scoring cards. */
function evaluate(text: string, changes: Partial<GameRules> = {}): [PokerHandType, number[]] {
  const cards = parseCards(text)
  const { handType, scoringCardIds } = evaluateHand(cards, {
    ...createDefaultConfig().rules,
    ...changes,
  })
  return [handType, scoringCardIds.map((id) => cards.findIndex((card) => card.id === id))]
}

const ALL = [0, 1, 2, 3, 4]

describe('evaluateHand', () => {
  it.each<[string, PokerHandType, number[]]>([
    ['2S', 'highCard', [0]],
    ['2S KD 9C 5H 3S', 'highCard', [1]],
    ['9C KH 7D KS', 'pair', [1, 3]],
    ['4C KH 4D KS 2S', 'twoPair', [0, 1, 2, 3]],
    ['7C 7H 2D 7S', 'threeOfAKind', [0, 1, 3]],
    ['9C 6H 8D 5S 7S', 'straight', ALL],
    ['2H 9H KH 4H 6H', 'flush', ALL],
    ['3C KH 3D KS 3S', 'fullHouse', ALL],
    ['3C 3H KD 3D 3S', 'fourOfAKind', [0, 1, 3, 4]],
    ['9C 6C 8C 5C 7C', 'straightFlush', ALL],
    ['KD 10D AD QD JD', 'royalStraightFlush', ALL],
  ])('%s is %s', (text, handType, scoring) => {
    expect(evaluate(text)).toEqual([handType, scoring])
  })

  it.each<[string, string, PokerHandType]>([
    ['an ace as the lowest card', 'AS 2D 3C 4H 5S', 'straight'],
    ['an ace as the highest card', 'AS KD QC JH 10S', 'straight'],
    ['no wrap around the ace', 'QS KD AC 2H 3S', 'highCard'],
    ['a low straight flush, which is not royal', 'AS 2S 3S 4S 5S', 'straightFlush'],
    ['four cards as neither straight nor flush', '5S 6S 7S 8S', 'highCard'],
  ])('handles %s', (_, text, handType) => {
    expect(evaluate(text)[0]).toBe(handType)
  })

  describe('with duplicate cards', () => {
    it('counts five cards of one rank as four of a kind, using the first four', () => {
      expect(evaluate('7S 7S 7H 7D 7C')).toEqual(['fourOfAKind', [0, 1, 2, 3]])
      expect(evaluate('7S 7S 7S 7S 7S')).toEqual(['fourOfAKind', [0, 1, 2, 3]])
    })

    it('prefers the higher hand', () => {
      expect(evaluate('7S 7S 7S KS KS')[0]).toBe('fullHouse')
      expect(evaluate('7S 7S 2S 9S KS')[0]).toBe('flush')
    })
  })

  describe('with changed rules', () => {
    it('scores only the matching suit of a short flush', () => {
      expect(evaluate('2H 9H KS 4H 6H', { flushSize: 4 })).toEqual(['flush', [0, 1, 3, 4]])
      expect(evaluate('2H 9H KS 4H', { flushSize: 4 })[0]).toBe('highCard')
    })

    it('scores only the run of a short straight', () => {
      expect(evaluate('5S 6D KC 7H 8S', { straightSize: 4 })).toEqual(['straight', [0, 1, 3, 4]])
    })

    it('uses the first selected card when a run contains a repeated rank', () => {
      expect(evaluate('5S 6D 6C 7H 8S', { straightSize: 4 })).toEqual(['straight', [0, 1, 3, 4]])
    })

    it('uses the higher of two equal runs', () => {
      expect(evaluate('2S AD 3C QH KS', { straightSize: 3 })).toEqual(['straight', [1, 3, 4]])
    })

    it('needs one group of cards to satisfy both sizes for a straight flush', () => {
      const rules = { flushSize: 4, straightSize: 4 }
      expect(evaluate('5H 6H 7H 8H KH', rules)).toEqual(['straightFlush', [0, 1, 2, 3]])
      expect(evaluate('5H 6H 7H 8S KH', rules)[0]).toBe('flush')
      expect(evaluate('5H 6H 7H 8H', { flushSize: 4 })[0]).toBe('flush')
    })

    describe('with one missing rank', () => {
      const rules = { straightGaps: 1 } as const

      it.each([
        ['in the middle', '5S 6D 8H 9C 10S', 'straight'],
        ['next to the end', '5S 7D 8H 9C 10S', 'straight'],
        ['above a low ace', 'AS 3D 4H 5C 6S', 'straight'],
        ['below a high ace', '9S JD QH KC AS', 'straight'],
        ['nowhere', '5S 6D 7H 8C 9S', 'straight'],
        ['twice', '5S 7D 9H 10C JS', 'highCard'],
        ['for two ranks together', '5S 6D 9H 10C JS', 'highCard'],
        ['with only four cards', '5S 6D 8H 9C', 'highCard'],
        ['around the ace', 'QS KD AH 2C 3S', 'highCard'],
      ])('%s', (_, cards, handType) => {
        expect(evaluate(cards, rules)[0]).toBe(handType)
      })

      it('allows a straight flush, but a royal needs every rank', () => {
        expect(evaluate('9H JH QH KH AH', rules)[0]).toBe('straightFlush')
        expect(evaluate('10H JH QH KH AH', rules)[0]).toBe('royalStraightFlush')
      })

      it('scores the longest run of a short straight', () => {
        const short = { ...rules, straightSize: 4 }
        expect(evaluate('5S 6D 7H 8C 10S', short)).toEqual(['straight', [0, 1, 2, 3, 4]])
        expect(evaluate('5S 6D 8H 9C KS', short)).toEqual(['straight', [0, 1, 2, 3]])
      })
    })

    it('keeps royal for five cards only', () => {
      const rules = { flushSize: 4, straightSize: 4 }
      expect(evaluate('JH QH KH AH', rules)[0]).toBe('straightFlush')
      expect(evaluate('10H JH QH KH AH', rules)[0]).toBe('royalStraightFlush')
    })

    it('can score every played card without changing the hand type', () => {
      expect(evaluate('9C KH 7D KS', { allPlayedCardsScore: true })).toEqual(['pair', [0, 1, 2, 3]])
    })
  })
})
