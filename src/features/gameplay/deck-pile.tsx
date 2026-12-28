import { useReducedMotionConfig } from 'motion/react'
import { useRef, type Ref } from 'react'

import { playSound } from '@/audio/play-sound'
import { CardBack } from '@/components/cards/card-back'
import { playShuffle } from '@/features/gameplay/play-shuffle'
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

/**
 * The cards that are left to draw, face down. Decoration, because the deck button has the number.
 * A double click shuffles them, but only for show: the order of the cards never changes.
 */
export function DeckPile({ ref, count, className }: DeckPileProps) {
  const isStill = useReducedMotionConfig() === true
  const shuffleRef = useRef<HTMLDivElement>(null)
  const shuffle = () => {
    if (isStill || count < 2 || shuffleRef.current!.childElementCount > 0) return
    playShuffle(shuffleRef.current!)
    playSound('deck-shuffle')
  }
  const layerCount = Math.ceil(count / CARDS_PER_LAYER)

  return (
    <div
      ref={ref}
      aria-hidden
      data-deck-pile
      onDoubleClick={shuffle}
      className={cn(
        'absolute touch-manipulation select-none aspect-5/7 rounded-card border border-dashed border-card-edge/50 bg-background/15',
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
      {/* Always empty for React. As high as the top of the pile. */}
      <div
        ref={shuffleRef}
        className="pointer-events-none absolute inset-0"
        style={{ translate: `0 ${(layerCount - 1) * -2.5}%` }}
      />
    </div>
  )
}
