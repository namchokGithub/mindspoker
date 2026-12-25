import { expect, it } from 'vitest'

import { createDeck } from './card'
import { createDefaultConfig } from './config'

it('creates 52 different cards from the default config', () => {
  const deck = createDeck(createDefaultConfig())

  expect(deck).toHaveLength(52)
  expect(new Set(deck.map(({ rank, suit }) => `${rank}-${suit}`)).size).toBe(52)
})

it('gives cards with the same rank and suit different IDs', () => {
  const ace = { rank: 'A', suit: 'spades' } as const

  expect(createDeck({ ...createDefaultConfig(), deck: [ace, ace] })).toEqual([
    { id: 'card-0', ...ace },
    { id: 'card-1', ...ace },
  ])
})
