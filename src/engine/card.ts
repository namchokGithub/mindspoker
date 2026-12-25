import type { Card, GameConfig } from './types'

/** IDs come from deck order, so the same configuration always produces the same cards. */
export function createDeck(config: GameConfig): Card[] {
  return config.deck.map(({ rank, suit }, index) => ({ id: `card-${index}`, rank, suit }))
}
