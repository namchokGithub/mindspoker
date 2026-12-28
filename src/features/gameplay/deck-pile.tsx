import type { Ref } from 'react'

import { CardBack } from '@/components/cards/card-back'
import { cn } from '@/lib/utils'

/** How many cards one visible layer of the pile stands for. */
const CARDS_PER_LAYER = 10

interface DeckPileProps {
  /** Has the size of a card, also when the pile is empty. New cards fly from here. */
  ref: Ref<HTMLDivElement>
  /** The number of cards that are left to draw. */
  count: number
  className?: string
}

/** The cards that are left to draw, face down. Decoration, because the deck button has the number. */
export function DeckPile({ ref, count, className }: DeckPileProps) {
  const layerCount = Math.ceil(count / CARDS_PER_LAYER)

  return (
    <div
      ref={ref}
      aria-hidden
      data-deck-pile
      className={cn(
        'pointer-events-none absolute aspect-5/7 rounded-card border border-dashed border-card-edge/50 bg-background/15',
        className,
      )}
    >
      {Array.from({ length: layerCount }, (_, layer) => (
        <CardBack
          key={layer}
          className={cn(
            'absolute inset-0 rounded-card ring-1 ring-hall-shadow/70 ring-inset',
            layer === 0 && 'shadow-md',
          )}
          // Each layer is a little higher than the one below it.
          style={{ translate: `0 ${layer * -2.5}%` }}
        />
      ))}
    </div>
  )
}
