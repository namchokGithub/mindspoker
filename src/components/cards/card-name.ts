import { getEnhancement } from '@/content/enhancements'
import type { Card } from '@/engine'

/** For example "K of hearts", or "Crystal K of hearts" for a special card. */
export function getCardName({ rank, suit, enhancementId }: Omit<Card, 'id'>): string {
  const name = `${rank} of ${suit}`
  return enhancementId ? `${getEnhancement(enhancementId).name} ${name}` : name
}
