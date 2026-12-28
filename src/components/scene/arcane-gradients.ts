import type { PokerHandType } from '@/engine'

/** The colors of the magic of each poker hand: shadow, highlight, and gold. */
export const ARCANE_GRADIENTS = {
  highCard: ['#B9AFB9', '#F0E4DA', '#D4AF72'],
  pair: ['#679D87', '#B6E2C3', '#D4AF72'],
  twoPair: ['#639DA8', '#ACE1DC', '#D4AF72'],
  threeOfAKind: ['#718BC6', '#C1D4FF', '#D4AF72'],
  straight: ['#9175C6', '#D2B9FF', '#D4AF72'],
  flush: ['#B075BE', '#EBC3F5', '#D4AF72'],
  fullHouse: ['#C16B99', '#FFC4DC', '#D4AF72'],
  fourOfAKind: ['#D16A70', '#FFB9A6', '#D4AF72'],
  straightFlush: ['#C89148', '#FFDA97', '#E8B85E'],
  royalStraightFlush: ['#D4AF72', '#FFF6DC', '#FFD780'],
} as const satisfies Record<PokerHandType, readonly [string, string, string]>
