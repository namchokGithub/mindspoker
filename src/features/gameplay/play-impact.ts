import type { PlayImpact } from '@/components/scene/card-effects-layer'
import type { PokerHandType, ScoringResult } from '@/engine'

/** Rare hands are special with any score. */
const handImpacts: Partial<Record<PokerHandType, PlayImpact>> = {
  straight: 'strong',
  flush: 'strong',
  fullHouse: 'strong',
  fourOfAKind: 'legendary',
  straightFlush: 'legendary',
  royalStraightFlush: 'legendary',
}

/** A small hand with good modifiers can matter as much as a rare one, so the score counts too. */
export function getPlayImpact(
  { handType, finalScore }: ScoringResult,
  targetScore: number,
): PlayImpact {
  const share = finalScore / targetScore
  if (share >= 1 || handImpacts[handType] === 'legendary') return 'legendary'
  if (share >= 0.4 || handImpacts[handType] === 'strong') return 'strong'
  return 'normal'
}
