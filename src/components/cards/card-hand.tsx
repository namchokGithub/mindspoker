import { AnimatePresence, motion } from 'motion/react'

import { PlayingCard } from '@/components/cards/playing-card'
import type { Card } from '@/engine'
import { useMessages } from '@/i18n/use-messages'

interface CardHandProps {
  cards: Card[]
  selectedIds: string[]
  /** The number of cards that can be selected. */
  limit: number
  onSelect: (id: string) => void
}

export function CardHand({ cards, selectedIds, limit, onSelect }: CardHandProps) {
  const t = useMessages()

  return (
    // The narrow width gives rows of four on mobile, so cards never overlap.
    <div
      role="group"
      aria-label={t.game.hand}
      className="relative mx-auto flex max-w-64 flex-wrap justify-center gap-x-2 gap-y-4 pt-3 sm:max-w-none"
    >
      <AnimatePresence mode="popLayout">
        {cards.map((card) => (
          <motion.div
            key={card.id}
            layout="position"
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -48, pointerEvents: 'none' }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <PlayingCard
              card={card}
              selected={selectedIds.includes(card.id)}
              unavailable={selectedIds.length >= limit && !selectedIds.includes(card.id)}
              onSelect={onSelect}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
