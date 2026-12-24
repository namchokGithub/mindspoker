import type { Card } from '@/engine'

/** Placeholder data for the UI skeletons. Replace with engine state. */
export const mockHand: Card[] = [
  { id: 'mock-1', rank: 'A', suit: 'spades' },
  { id: 'mock-2', rank: 'K', suit: 'hearts' },
  { id: 'mock-3', rank: 'Q', suit: 'diamonds' },
  { id: 'mock-4', rank: 'J', suit: 'clubs' },
  { id: 'mock-5', rank: '10', suit: 'spades' },
  { id: 'mock-6', rank: '7', suit: 'hearts' },
  { id: 'mock-7', rank: '4', suit: 'diamonds' },
  { id: 'mock-8', rank: '2', suit: 'clubs' },
]

export const mockRunStats = [
  { label: 'Round', value: '1' },
  { label: 'Target', value: '300' },
  { label: 'Score', value: '0' },
  { label: 'Hands', value: '4' },
  { label: 'Discards', value: '3' },
]

export const mockShopItems = [
  { id: 'item-1', name: 'Placeholder modifier', description: 'Effect description', price: 5 },
  { id: 'item-2', name: 'Placeholder card', description: 'Effect description', price: 3 },
  { id: 'item-3', name: 'Placeholder pack', description: 'Effect description', price: 4 },
]
