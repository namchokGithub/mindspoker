import { getEnhancement, isAnySuit } from '@/content/enhancements'
import type { Card } from '@/engine'

/** For example "K of hearts", "Crystal K of hearts", or "Wild K". */
export function getCardName({ rank, suit, enhancementId }: Omit<Card, 'id'>): string {
  const name = isAnySuit({ enhancementId }) ? rank : `${rank} of ${suit}`
  return enhancementId ? `${getEnhancement(enhancementId).name} ${name}` : name
}
