export type Suit = 'spades' | 'hearts' | 'clubs' | 'diamonds'

export type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A'

export interface Card {
  /** Unique per card instance, because a deck may contain duplicates. */
  id: string
  rank: Rank
  suit: Suit
}
