import { getEnhancement, isAnySuit } from '@/content/enhancements'
import { getEvolution } from '@/content/evolutions'
import type { Card } from '@/engine'
import type { Messages } from '@/i18n/en'

/** The name of what makes a card special or evolved. A card never has both. */
export function getCardEffectName(
  { enhancementId, evolutionId }: Pick<Card, 'enhancementId' | 'evolutionId'>,
  t: Messages,
): string | undefined {
  if (enhancementId) return t.enhancementNames[getEnhancement(enhancementId).id]
  if (evolutionId) return t.evolutionNames[getEvolution(evolutionId).id]
  return undefined
}

/** What the special or evolved card does. */
export function getCardEffectDescription(
  { enhancementId, evolutionId }: Pick<Card, 'enhancementId' | 'evolutionId'>,
  t: Messages,
): string | undefined {
  if (enhancementId) return t.enhancementDescriptions[getEnhancement(enhancementId).id]
  if (evolutionId) return t.evolutionDescriptions[getEvolution(evolutionId).id]
  return undefined
}

export function getCardName(card: Omit<Card, 'id'>, t: Messages): string {
  return t.cardName(
    card.rank,
    isAnySuit(card) ? undefined : t.suits[card.suit],
    getCardEffectName(card, t),
  )
}
