import type { Card } from '@/engine'

export type SortKey = 'rank' | 'suit'

const RANK_ORDER = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2']
const SUIT_ORDER = ['spades', 'hearts', 'clubs', 'diamonds']

export function sortCards(cards: Card[], sortKey: SortKey): Card[] {
  const byRank = (a: Card, b: Card) => RANK_ORDER.indexOf(a.rank) - RANK_ORDER.indexOf(b.rank)
  const bySuit = (a: Card, b: Card) => SUIT_ORDER.indexOf(a.suit) - SUIT_ORDER.indexOf(b.suit)
  return cards.toSorted((a, b) =>
    sortKey === 'rank' ? byRank(a, b) || bySuit(a, b) : bySuit(a, b) || byRank(a, b),
  )
}
