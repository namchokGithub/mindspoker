import { motion, type Variants } from 'motion/react'

import { CardFace } from '@/components/cards/card-face'
import { getCardName } from '@/components/cards/card-name'
import type { Card } from '@/engine'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'

interface PlayingCardProps {
  card: Card
  selected?: boolean
  /** Dims the card. The parent decides what a click does. */
  unavailable?: boolean
  onSelect?: (id: string) => void
  className?: string
}

const lift: Variants = {
  idle: { y: 0, rotate: 0 },
  hover: { y: -8, rotate: 2.5 },
  selected: { y: -12, rotate: 0 },
  selectedHover: { y: -16, rotate: 2.5 },
}

const glow: Variants = {
  idle: { opacity: 0 },
  hover: { opacity: 0 },
  selected: { opacity: 1 },
  selectedHover: { opacity: 1 },
}

export function PlayingCard({
  card,
  selected = false,
  unavailable = false,
  onSelect,
  className,
}: PlayingCardProps) {
  const t = useMessages()

  return (
    // The button stays in its place and only the face moves, or a pointer at the edge of the card
    // would lose it and find it again without end.
    <motion.button
      type="button"
      aria-label={getCardName(card, t)}
      aria-pressed={selected}
      aria-disabled={unavailable}
      onClick={() => onSelect?.(card.id)}
      initial={false}
      animate={selected ? 'selected' : 'idle'}
      whileHover={selected ? 'selectedHover' : unavailable ? 'idle' : 'hover'}
      whileTap={{ scale: 0.97 }}
      className={cn(
        'group block w-(--hand-card) cursor-pointer outline-none select-none',
        unavailable && 'cursor-not-allowed brightness-60',
        className,
      )}
    >
      <motion.span
        data-card-id={card.id}
        variants={lift}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className="relative block rounded-card group-focus-visible:ring-4 group-focus-visible:ring-ring"
      >
        <motion.span
          aria-hidden
          variants={glow}
          transition={{ duration: 0.18 }}
          className="absolute inset-0 rounded-card shadow-[0_0_1rem_0.1875rem_var(--gold)]"
        />
        <CardFace card={card} className={cn(selected && 'ring-3 ring-gold')} />
      </motion.span>
    </motion.button>
  )
}
