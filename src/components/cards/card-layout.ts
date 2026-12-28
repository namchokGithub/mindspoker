import type { Rank, Suit } from '@/engine'

/** The size of the drawing of a card. All places on a card are in this box. */
export const CARD_WIDTH = 250
export const CARD_HEIGHT = 350

export const isRedSuit = (suit: Suit) => suit === 'hearts' || suit === 'diamonds'

/** The suit below the rank. Both are on the left, because the next card can cover the rest. */
export const INDEX_SUIT = { x: 41, y: 100, size: 50 }

/** The rank in the corner. The J of the font goes below its line, so it is smaller and higher. */
export const getIndexRank = (rank: Rank) =>
  rank === 'J' ? { x: 41, y: 57, size: 59 } : { x: 41, y: 66, size: 70 }

interface PipLayout {
  /** The number of suits in each row. */
  rows: number[]
  size: number
  rowGap: number
  columnGap: number
  /** The middle of all rows. It leaves room for the rank and for a seal. */
  x: number
  y: number
}

interface FigureLayout {
  x: number
  y: number
  width: number
  height: number
  /** The suit that is drawn on the picture. */
  emblem?: { x: number; y: number; size: number; isGold: boolean }
}

export type CourtRank = 'J' | 'Q' | 'K'
type FigureRank = CourtRank | 'A'
type PipRank = Exclude<Rank, FigureRank>

export const PIPS: Record<PipRank, PipLayout> = {
  2: { rows: [1, 1], size: 86, rowGap: 109, columnGap: 0, x: 158, y: 178 },
  3: { rows: [1, 1, 1], size: 67, rowGap: 80, columnGap: 0, x: 158, y: 178 },
  4: { rows: [2, 2], size: 65, rowGap: 101, columnGap: 76, x: 158, y: 178 },
  5: { rows: [2, 1, 2], size: 58, rowGap: 76, columnGap: 80, x: 158, y: 178 },
  6: { rows: [2, 2, 2], size: 56, rowGap: 73, columnGap: 74, x: 158, y: 178 },
  7: { rows: [2, 3, 2], size: 49, rowGap: 73, columnGap: 54, x: 150, y: 212 },
  8: { rows: [3, 2, 3], size: 48, rowGap: 73, columnGap: 54, x: 150, y: 212 },
  9: { rows: [3, 3, 3], size: 46, rowGap: 68, columnGap: 52, x: 150, y: 212 },
  10: { rows: [2, 2, 2, 2, 2], size: 47, rowGap: 53, columnGap: 70, x: 164, y: 178 },
}

export const FIGURES: Record<FigureRank, FigureLayout> = {
  A: {
    x: 69,
    y: 125,
    width: 179,
    height: 209,
    emblem: { x: 156, y: 228, size: 59, isGold: false },
  },
  K: { x: 14, y: 102, width: 232, height: 232 },
  Q: { x: 19, y: 117, width: 227, height: 217 },
  J: {
    x: 33,
    y: 108,
    width: 214,
    height: 226,
    emblem: { x: 184, y: 271, size: 30, isGold: true },
  },
}

export const isFigure = (rank: Rank): rank is FigureRank => rank in FIGURES
