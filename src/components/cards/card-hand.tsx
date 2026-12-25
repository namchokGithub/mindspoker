import { PlayingCard } from '@/components/cards/playing-card'
import type { Card } from '@/engine'

interface CardHandProps {
  cards: Card[]
  selectedIds: string[]
  disabled?: boolean
  onSelect: (id: string) => void
}

export function CardHand({ cards, selectedIds, disabled, onSelect }: CardHandProps) {
  return (
    // The narrow width gives rows of four on mobile, so cards never overlap.
    <div
      role="group"
      aria-label="Hand"
      className="mx-auto flex max-w-64 flex-wrap justify-center gap-x-2 gap-y-4 pt-3 sm:max-w-none"
    >
      {cards.map((card) => (
        <PlayingCard
          key={card.id}
          card={card}
          selected={selectedIds.includes(card.id)}
          disabled={disabled}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}
