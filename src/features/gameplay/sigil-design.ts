import type { SigilDesign } from '@/components/scene/table-effects-layer'
import { isAnySuit } from '@/content/enhancements'
import type { Card, PokerHandType, ScoringResult } from '@/engine'

const oneSuitHands: PokerHandType[] = ['flush', 'straightFlush', 'royalStraightFlush']

export function getSigilDesign(
  deck: Card[],
  { handType, scoringCardIds }: ScoringResult,
): SigilDesign {
  // The other hands show all suits, so their sigil does not change with the cards.
  const suited = oneSuitHands.includes(handType)
    ? deck.find((card) => scoringCardIds.includes(card.id) && !isAnySuit(card))
    : undefined
  return { hand: handType, suit: suited?.suit ?? 'spades' }
}
