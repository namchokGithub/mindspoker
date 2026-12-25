import { CardFace } from '@/components/cards/card-face'
import type { Card } from '@/engine'
import { cn } from '@/lib/utils'

interface MiniCardsProps {
  cards: Card[]
  /** Other cards are dimmed. All cards are shown normally when this is missing. */
  scoringCardIds?: string[]
}

/** A small, read-only row of cards. */
export function MiniCards({ cards, scoringCardIds }: MiniCardsProps) {
  return (
    <ul className="flex shrink-0 gap-1">
      {cards.map((card) => (
        <li
          key={card.id}
          aria-label={`${card.rank} of ${card.suit}`}
          className={cn('w-9', scoringCardIds?.includes(card.id) === false && 'opacity-40')}
        >
          <CardFace card={card} />
        </li>
      ))}
    </ul>
  )
}
