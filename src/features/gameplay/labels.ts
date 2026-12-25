import type { ActionError, GameConfig } from '@/engine'
import type { Messages } from '@/i18n/en'

export function getErrorMessage(error: ActionError, config: GameConfig, t: Messages): string {
  switch (error) {
    case 'INVALID_CARD_COUNT':
      return t.errors.cardCount(config)
    case 'NO_PLAYS_REMAINING':
      return t.errors.noPlays
    case 'NO_DISCARDS_REMAINING':
      return t.errors.noDiscards
    default:
      return t.errors.unavailable
  }
}
