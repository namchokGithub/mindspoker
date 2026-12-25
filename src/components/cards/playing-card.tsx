import { Club, Diamond, Heart, Spade, type LucideIcon } from 'lucide-react'
import { motion } from 'motion/react'

import type { Card, Suit } from '@/engine'
import { cn } from '@/lib/utils'

const suitIcons: Record<Suit, LucideIcon> = {
  spades: Spade,
  hearts: Heart,
  clubs: Club,
  diamonds: Diamond,
}

interface PlayingCardProps {
  card: Card
  selected?: boolean
  disabled?: boolean
  onSelect?: (id: string) => void
  className?: string
}

export function PlayingCard({
  card,
  selected = false,
  disabled = false,
  onSelect,
  className,
}: PlayingCardProps) {
  const SuitIcon = suitIcons[card.suit]
  const isRed = card.suit === 'hearts' || card.suit === 'diamonds'

  return (
    <motion.button
      type="button"
      aria-label={`${card.rank} of ${card.suit}`}
      aria-pressed={selected}
      disabled={disabled}
      onClick={() => onSelect?.(card.id)}
      initial={false}
      animate={{ y: selected ? -12 : 0 }}
      whileHover={disabled ? undefined : { y: selected ? -14 : -6 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className={cn(
        'relative flex aspect-5/7 w-14 shrink-0 cursor-pointer flex-col justify-between rounded-lg border bg-card p-1.5 text-card-foreground shadow-sm outline-none select-none focus-visible:ring-3 focus-visible:ring-ring disabled:cursor-default disabled:opacity-60 sm:w-16 sm:p-2 md:w-20 lg:w-24',
        isRed && 'text-suit-red',
        selected && 'border-primary ring-2 ring-primary',
        className,
      )}
    >
      <span className="flex w-fit flex-col items-center text-sm leading-none font-semibold sm:text-lg">
        {card.rank}
        <SuitIcon aria-hidden className="mt-1 size-3 fill-current sm:size-4" />
      </span>
      <SuitIcon aria-hidden className="size-5 self-end fill-current sm:size-8" />
    </motion.button>
  )
}
