import { AnimatePresence, motion, useReducedMotionConfig, type Variants } from 'motion/react'
import { useLayoutEffect, useRef, type RefObject } from 'react'

import { playSound } from '@/audio/play-sound'
import {
  FLIGHT_INTERVAL,
  flyFrom,
  getCardElements,
  getCardPlaces,
  REVEAL_TIME,
  type CardPlaces,
} from '@/components/cards/card-flight'
import { PlayingCard } from '@/components/cards/playing-card'
import type { CardEffects } from '@/components/scene/card-effects-layer'
import type { Card } from '@/engine'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'

interface CardHandProps {
  handRef: RefObject<HTMLDivElement | null>
  /** The pile on the table. New cards come from here. */
  deckRef: RefObject<HTMLElement | null>
  /** Has one element for each slot. Cards come back from here. */
  tableRef: RefObject<HTMLElement | null>
  /** Where new cards were on the table, when they are no longer there. Used once. */
  drawnPlacesRef: RefObject<CardPlaces>
  cardEffectsRef: RefObject<CardEffects | null>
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
  drawnPlacesRef,
  cardEffectsRef,
  cards,
  selectedIds,
  limit,
  isActive,
  leavesToTable,
  onSelect,
}: CardHandProps) {
  const t = useMessages()
  const isStill = useReducedMotionConfig() === true
  const seen = useRef<{ cardIds: string[]; selectedIds: string[] }>({
    cardIds: [],
    selectedIds: [],
  })
  const cardIds = cards.map(({ id }) => id)

  useLayoutEffect(() => {
    const before = seen.current
    seen.current = { cardIds, selectedIds }
    const drawnPlaces = drawnPlacesRef.current
    drawnPlacesRef.current = new Map()
    const deck = deckRef.current?.getBoundingClientRect()
    const newIds = cardIds.filter((id) => !before.cardIds.includes(id))
    if (isStill || !deck) {
      if (newIds.length > 0) playSound('card-deal')
      return
    }
    // An evolved card is still on the table when it comes back.
    const tablePlaces = getCardPlaces(tableRef.current, newIds)
    const places = new Map(
      newIds.map((id) => [id, drawnPlaces.get(id) ?? tablePlaces.get(id) ?? deck]),
    )
    // A card that is no longer selected comes back from its slot.
    before.selectedIds.forEach((id, slot) => {
      const place = tableRef.current?.children[slot]?.getBoundingClientRect()
      if (place && !selectedIds.includes(id) && !newIds.includes(id)) places.set(id, place)
    })

    getCardElements(handRef.current, [...places.keys()])
      // A card that leaves the hand is still there for a moment.
      .filter(({ dataset }) => cardIds.includes(dataset.cardId!))
      .forEach((element, index) => {
        const holder = element.closest<HTMLElement>('[data-place]')!
        // Above the table and the cards on their way before it.
        holder.style.zIndex = '20'
        const delay = index * FLIGHT_INTERVAL
        const from = places.get(element.dataset.cardId!)!
        const turn = from === deck ? 'reveal' : 'lean'
        const flight = flyFrom(element, from, delay, turn, cardEffectsRef.current)
        if (newIds.includes(element.dataset.cardId!)) playSound('card-deal', { delay })
        if (turn === 'reveal') playSound('card-flip', { delay: delay + REVEAL_TIME })
        flight.onfinish = () => holder.style.removeProperty('z-index')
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
              // The focus ring and the light of a seal must be above the next cards.
              'has-focus-visible:z-10 has-data-playing:z-10',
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
