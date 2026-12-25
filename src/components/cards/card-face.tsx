import { Club, Diamond, Heart, Spade, type LucideIcon } from 'lucide-react'

import type { Card, Suit } from '@/engine'
import { cn } from '@/lib/utils'

const suitIcons: Record<Suit, LucideIcon> = {
  spades: Spade,
  hearts: Heart,
  clubs: Club,
  diamonds: Diamond,
}

/** The look of a card. The parent sets its width and accessible name. */
export function CardFace({ card, className }: { card: Card; className?: string }) {
  const SuitIcon = suitIcons[card.suit]
  const isRed = card.suit === 'hearts' || card.suit === 'diamonds'

  return (
    <span
      aria-hidden
      className={cn(
        '@container relative flex aspect-5/7 w-full items-center justify-center rounded-lg border border-card-edge bg-card-face text-card-ink shadow-md',
        isRed && 'text-suit-red',
        className,
      )}
    >
      <span className="absolute inset-[4%] rounded-md border border-card-edge/60" />
      <span className="absolute top-[7%] left-[10%] flex flex-col items-center font-heading text-[length:26cqw] leading-none font-bold">
        {card.rank}
        <SuitIcon className="mt-[10%] size-[17cqw] fill-current" />
      </span>
      <SuitIcon className="absolute right-[13%] bottom-[11%] size-[42cqw] fill-current" />
    </span>
  )
}
