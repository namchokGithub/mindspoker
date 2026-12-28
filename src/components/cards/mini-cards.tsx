import { CardFace } from '@/components/cards/card-face'
import { getCardName } from '@/components/cards/card-name'
import type { Card } from '@/engine'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'

interface MiniCardsProps {
  cards: Card[]
  /** Other cards are dimmed. All cards are shown normally when this is missing. */
  highlightedCardIds?: string[]
  /** Smaller cards with only the rank and suit, for a list to compare. */
  isCompact?: boolean
}

/** A small, read-only row of cards. */
export function MiniCards({ cards, highlightedCardIds, isCompact }: MiniCardsProps) {
  const t = useMessages()

  return (
    <ul className="flex shrink-0 flex-wrap gap-1">
      {cards.map((card) => (
        <li
          key={card.id}
          aria-label={getCardName(card, t)}
          className={cn(
            isCompact ? 'w-6.5' : 'w-9',
            highlightedCardIds?.includes(card.id) === false && 'opacity-40',
          )}
        >
          <CardFace card={card} isCompact={isCompact} />
        </li>
      ))}
    </ul>
  )
}
