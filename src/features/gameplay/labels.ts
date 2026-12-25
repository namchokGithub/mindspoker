import type { ActionError, GameConfig, PokerHandType } from '@/engine'

export const handLabels: Record<PokerHandType, string> = {
  highCard: 'High Card',
  pair: 'Pair',
  twoPair: 'Two Pair',
  threeOfAKind: 'Three of a Kind',
  straight: 'Straight',
  flush: 'Flush',
  fullHouse: 'Full House',
  fourOfAKind: 'Four of a Kind',
  straightFlush: 'Straight Flush',
  royalStraightFlush: 'Royal Straight Flush',
}

export function getErrorMessage(error: ActionError, config: GameConfig): string {
  switch (error) {
    case 'INVALID_CARD_COUNT':
      return `Select ${config.minSelectedCards} to ${config.maxSelectedCards} cards.`
    case 'NO_PLAYS_REMAINING':
      return 'No plays left.'
    case 'NO_DISCARDS_REMAINING':
      return 'No discards left.'
    default:
      return 'This action is not available now.'
  }
}
