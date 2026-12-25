import { getEnhancement, isAnySuit } from '@/content/enhancements'
import type { Card } from '@/engine'
import type { Messages } from '@/i18n/en'

export function getCardName({ rank, suit, enhancementId }: Omit<Card, 'id'>, t: Messages): string {
  return t.cardName(
    rank,
    isAnySuit({ enhancementId }) ? undefined : t.suits[suit],
    enhancementId && t.enhancementNames[getEnhancement(enhancementId).id],
  )
}
