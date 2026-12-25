import { CardFace } from '@/components/cards/card-face'
import { getCardName } from '@/components/cards/card-name'
import type { Card } from '@/engine'
import { cn } from '@/lib/utils'

interface MiniCardsProps {
  cards: Card[]
  /** Other cards are dimmed. All cards are shown normally when this is missing. */
  highlightedCardIds?: string[]
}

/** A small, read-only row of cards. */
export function MiniCards({ cards, highlightedCardIds }: MiniCardsProps) {
  return (
    <ul className="flex shrink-0 flex-wrap gap-1">
      {cards.map((card) => (
        <li
          key={card.id}
          aria-label={getCardName(card)}
          className={cn('w-9', highlightedCardIds?.includes(card.id) === false && 'opacity-40')}
        >
          <CardFace card={card} />
        </li>
      ))}
    </ul>
  )
}
