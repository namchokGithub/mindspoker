import { PlayingCard } from '@/components/cards/playing-card'
import type { Card } from '@/engine'

interface CardHandProps {
  cards: Card[]
  selectedIds: string[]
  onSelect: (id: string) => void
}

export function CardHand({ cards, selectedIds, onSelect }: CardHandProps) {
  return (
    <div role="group" aria-label="Hand" className="flex justify-center pt-6">
      {cards.map((card) => (
        <PlayingCard
          key={card.id}
          card={card}
          selected={selectedIds.includes(card.id)}
          onSelect={onSelect}
          className="not-first:-ml-6 focus-visible:z-10 sm:not-first:-ml-4 lg:not-first:ml-2"
        />
      ))}
    </div>
  )
}
