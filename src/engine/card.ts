import type { Card, EvolutionDefinition, GameConfig, Suit } from './types'

/** IDs come from deck order, so the same configuration always produces the same cards. */
export function createDeck(config: GameConfig): Card[] {
  return config.deck.map(({ rank, suit }, index) => ({ id: `card-${index}`, rank, suit }))
}

export function hasSuit(card: Omit<Card, 'id'>, suit: Suit, config: GameConfig): boolean {
  if (card.suit === suit) return true
  return config.enhancementDefinitions.some(
    ({ id, anySuit }) => anySuit && id === card.enhancementId,
  )
}

export function getEvolution(card: Card, config: GameConfig): EvolutionDefinition | undefined {
  return config.evolutionDefinitions.find(({ id }) => id === card.evolutionId)
}
