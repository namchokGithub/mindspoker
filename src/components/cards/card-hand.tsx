import { AnimatePresence, motion } from 'motion/react'

import { PlayingCard } from '@/components/cards/playing-card'
import type { Card } from '@/engine'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'

interface CardHandProps {
  cards: Card[]
  selectedIds: string[]
  /** The number of cards that can be selected. */
  limit: number
  /** False when the round is over. The cards stay in place, but cannot be used. */
  isActive: boolean
  onSelect: (id: string) => void
}

export function CardHand({ cards, selectedIds, limit, isActive, onSelect }: CardHandProps) {
  const t = useMessages()

  return (
    // Always one line. When the cards do not fit, each one but the last gets a narrower place, and
    // its face goes on under the next card.
    <div
      role="group"
      aria-label={t.game.hand}
      inert={!isActive}
      className="relative flex h-full items-end justify-center"
    >
      <AnimatePresence mode="popLayout">
        {cards.map((card, index) => (
          <motion.div
            key={card.id}
            layout="position"
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -48, pointerEvents: 'none' }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className={cn(
              // The focus ring must be above the next cards.
              'has-focus-visible:z-10',
              index === cards.length - 1
                ? 'flex-none'
                : 'min-w-0 flex-[0_1_calc(var(--hand-card)+0.5rem)]',
            )}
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
