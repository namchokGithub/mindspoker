import { AnimatePresence, motion, useReducedMotionConfig, type Variants } from 'motion/react'
import { useLayoutEffect, useRef, type RefObject } from 'react'

import { flyFrom, getCardPlaces } from '@/components/cards/card-flight'
import { PlayingCard } from '@/components/cards/playing-card'
import type { Card } from '@/engine'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'

/** In seconds, between two cards that are drawn. */
const DRAW_INTERVAL = 0.05

interface CardHandProps {
  handRef: RefObject<HTMLDivElement | null>
  /** New cards come from here. */
  deckRef: RefObject<HTMLElement | null>
  /** Cards that come back from the table are still there when they start. */
  tableRef: RefObject<HTMLElement | null>
  cards: Card[]
  selectedIds: string[]
  /** The number of cards that can be selected. */
  limit: number
  /** False when the round is over. The cards stay in place, but cannot be used. */
  isActive: boolean
  /** True when the cards that leave go to the table, which shows them on their way. */
  leavesToTable: boolean
  onSelect: (id: string) => void
}

const variants: Variants = {
  leave: (leavesToTable: boolean) =>
    leavesToTable
      ? { opacity: 0, transition: { duration: 0 } }
      : { opacity: 0, y: -28, scale: 0.94, pointerEvents: 'none', transition: { duration: 0.3 } },
}

export function CardHand({
  handRef,
  deckRef,
  tableRef,
  cards,
  selectedIds,
  limit,
  isActive,
  leavesToTable,
  onSelect,
}: CardHandProps) {
  const t = useMessages()
  const isStill = useReducedMotionConfig() === true
  const seenIds = useRef<string[]>([])
  const cardIds = cards.map(({ id }) => id)

  useLayoutEffect(() => {
    const newIds = cardIds.filter((id) => !seenIds.current.includes(id))
    seenIds.current = cardIds
    const deck = deckRef.current?.getBoundingClientRect()
    if (isStill || !deck) return
    const tablePlaces = getCardPlaces(tableRef.current, newIds)
    newIds.forEach((id, index) => {
      const element = handRef.current?.querySelector<HTMLElement>(`[data-place="${id}"]`)
      if (!element) return
      // Above the table and the cards on their way before it.
      element.style.zIndex = '20'
      const delay = index * DRAW_INTERVAL
      const flight = flyFrom(
        element.firstElementChild as HTMLElement,
        tablePlaces.get(id) ?? deck,
        delay,
      )
      void flight.then(() => element.style.removeProperty('z-index'))
    })
  })

  return (
    // Always one line. When the cards do not fit, each one but the last gets a narrower place, and
    // its face goes on under the next card.
    <div
      ref={handRef}
      role="group"
      aria-label={t.game.hand}
      inert={!isActive}
      className="relative flex h-full items-end justify-center"
    >
      <AnimatePresence mode="popLayout" custom={leavesToTable}>
        {cards.map((card, index) => (
          <motion.div
            key={card.id}
            data-place={card.id}
            layout="position"
            custom={leavesToTable}
            variants={variants}
            exit="leave"
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className={cn(
              // The focus ring must be above the next cards.
              'has-focus-visible:z-10',
              index === cards.length - 1
                ? 'flex-none'
                : 'min-w-0 flex-[0_1_calc(var(--hand-card)+0.5rem)]',
            )}
          >
            <div className="w-(--hand-card)">
              <PlayingCard
                card={card}
                selected={selectedIds.includes(card.id)}
                unavailable={selectedIds.length >= limit && !selectedIds.includes(card.id)}
                onSelect={onSelect}
              />
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
