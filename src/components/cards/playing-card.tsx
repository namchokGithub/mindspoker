import { motion } from 'motion/react'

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

export function PlayingCard({
  card,
  selected = false,
  unavailable = false,
  onSelect,
  className,
}: PlayingCardProps) {
  const t = useMessages()

  return (
    <motion.button
      type="button"
      aria-label={getCardName(card, t)}
      aria-pressed={selected}
      aria-disabled={unavailable}
      onClick={() => onSelect?.(card.id)}
      initial={false}
      animate={{ y: selected ? -12 : 0 }}
      whileHover={{ y: selected ? -14 : unavailable ? 0 : -6 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className={cn(
        'block w-14 shrink-0 cursor-pointer rounded-lg outline-none select-none focus-visible:ring-4 focus-visible:ring-ring sm:w-16 md:w-20 lg:w-24',
        unavailable && 'cursor-not-allowed brightness-60',
        className,
      )}
    >
      <CardFace card={card} className={cn(selected && 'ring-3 ring-primary')} />
    </motion.button>
  )
}
