import { useReducedMotionConfig } from 'motion/react'
import { useLayoutEffect, useRef, type RefObject } from 'react'

import { playSound } from '@/audio/play-sound'
import { CardBack } from '@/components/cards/card-back'
import { CardFace } from '@/components/cards/card-face'
import { FLIGHT_INTERVAL, flyFrom, turnCard } from '@/components/cards/card-flight'
import { getCardName } from '@/components/cards/card-name'
import type { CardEffects } from '@/components/scene/card-effects-layer'
import type { Card } from '@/engine'
import type { DrawChoice } from '@/features/gameplay/use-draw-choice'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'

/** In seconds. */
const TURN_DURATION = 0.35

interface DrawOptionsProps {
  listRef: RefObject<HTMLUListElement | null>
  /** The cards come from here. */
  deckRef: RefObject<HTMLElement | null>
  cardEffectsRef: RefObject<CardEffects | null>
  choice: DrawChoice
  deck: Card[]
  onChoose: (slot: number) => void
}

/** Face-down cards in the slots of the table. A chosen one turns and shows what the player drew. */
export function DrawOptions({
  listRef,
  deckRef,
  cardEffectsRef,
  choice: { options, remaining },
  deck,
  onChoose,
}: DrawOptionsProps) {
  const t = useMessages()
  const isStill = useReducedMotionConfig() === true

  useLayoutEffect(() => {
    const pile = deckRef.current?.getBoundingClientRect()
    if (isStill || !pile) {
      playSound('card-deal')
      return
    }
    const elements = listRef.current!.querySelectorAll<HTMLElement>('[data-option]')
    elements.forEach((element, index) => {
      const delay = index * FLIGHT_INTERVAL
      flyFrom(element, pile, delay, null, cardEffectsRef.current)
      playSound('card-deal', { delay })
    })
    // Only when the cards appear.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <ul ref={listRef} aria-label={t.table.drawOptions} className="flex gap-[min(1.6cqw,0.75rem)]">
      {options.map((cardId, slot) => {
        const card = deck.find(({ id }) => id === cardId)
        return (
          <li key={slot} className="w-(--table-card)">
            {/* The same button when it is chosen, so it keeps the focus. */}
            <button
              type="button"
              aria-label={
                card ? getCardName(card, t) : t.table.drawOption(slot + 1, options.length)
              }
              aria-disabled={card !== undefined || remaining === 0}
              onClick={() => onChoose(slot)}
              className={cn(
                'block w-full rounded-card outline-none transition duration-200 focus-visible:ring-4 focus-visible:ring-ring motion-reduce:transition-none',
                !card && remaining > 0 && 'cursor-pointer hover:-translate-y-1.5 active:scale-97',
                // The cards that were not chosen go away.
                !card && remaining === 0 && 'scale-90 opacity-0',
              )}
            >
              <span data-option className="block">
                {card ? (
                  <ChosenCard card={card} isStill={isStill} />
                ) : (
                  <CardBack className="rounded-card shadow-md" />
                )}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

function ChosenCard({ card, isStill }: { card: Card; isStill: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    if (!isStill) turnCard(ref.current!, 'reveal', 0, TURN_DURATION)
    // Only when the card appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <span ref={ref} data-card-id={card.id} className="block">
      <CardFace card={card} className="ring-3 ring-gold" />
    </span>
  )
}
