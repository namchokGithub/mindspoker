import { isAnySuit } from '@/content/enhancements'
import type { Card } from '@/engine'

export type SortKey = 'rank' | 'suit'

const RANK_ORDER = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2']
const SUIT_ORDER = ['spades', 'hearts', 'clubs', 'diamonds']

/** Cards that count as every suit come last. */
function getSuitOrder(card: Card): number {
  return isAnySuit(card) ? SUIT_ORDER.length : SUIT_ORDER.indexOf(card.suit)
}

export function sortCards(cards: Card[], sortKey: SortKey): Card[] {
  const byRank = (a: Card, b: Card) => RANK_ORDER.indexOf(a.rank) - RANK_ORDER.indexOf(b.rank)
  const bySuit = (a: Card, b: Card) => getSuitOrder(a) - getSuitOrder(b)
  return cards.toSorted((a, b) =>
    sortKey === 'rank' ? byRank(a, b) || bySuit(a, b) : bySuit(a, b) || byRank(a, b),
  )
}
