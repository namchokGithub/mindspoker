import {
  AudioWaveform,
  ChevronsUp,
  CirclePlus,
  Club,
  Diamond,
  Gem,
  HandCoins,
  Heart,
  Hourglass,
  Repeat2,
  Sparkles,
  Spade,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { motion, useReducedMotionConfig } from 'motion/react'

import { getCardEffectName } from '@/components/cards/card-name'
import { isAnySuit } from '@/content/enhancements'
import type { EvolutionId } from '@/content/evolutions'
import type { Card, Suit } from '@/engine'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'

const suitIcons: Record<Suit, LucideIcon> = {
  spades: Spade,
  hearts: Heart,
  clubs: Club,
  diamonds: Diamond,
}

const enhancementIcons: Record<string, LucideIcon> = {
  bonus: CirclePlus,
  power: Zap,
  crystal: Gem,
  echo: Repeat2,
  wild: Sparkles,
}

export const evolutionIcons: Record<EvolutionId, LucideIcon> = {
  power: ChevronsUp,
  resonance: AudioWaveform,
  vigil: Hourglass,
  tribute: HandCoins,
}

const isRedSuit = (suit: Suit) => suit === 'hearts' || suit === 'diamonds'

interface CardFaceProps {
  card: Omit<Card, 'id'>
  /** Only a large rank and suit, for cards that are too small for the full face. */
  isCompact?: boolean
  className?: string
}

/** The look of a card. The parent sets its width and accessible name. */
export function CardFace({ card, isCompact = false, className }: CardFaceProps) {
  const t = useMessages()
  const isStill = useReducedMotionConfig() === true
  const SuitIcon = suitIcons[card.suit]
  const EnhancementIcon = card.enhancementId && enhancementIcons[card.enhancementId]
  const EvolutionIcon =
    card.evolutionId && (evolutionIcons as Record<string, LucideIcon>)[card.evolutionId]
  const BadgeIcon = EnhancementIcon || EvolutionIcon
  const isWild = isAnySuit(card)
  const isRed = !isWild && isRedSuit(card.suit)

  if (isCompact) {
    return (
      <span
        aria-hidden
        className={cn(
          '@container flex aspect-5/7 w-full items-center justify-center rounded-sm border border-card-edge bg-card-face text-card-ink',
          isRed && 'text-suit-red',
          className,
        )}
      >
        <span className="flex flex-col items-center font-heading text-[length:52cqw] leading-none font-bold">
          {card.rank}
          <SuitIcon className="mt-[8%] size-[44cqw] fill-current" />
        </span>
      </span>
    )
  }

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
        {!isWild && <SuitIcon className="mt-[10%] size-[17cqw] fill-current" />}
      </span>
      {isWild ? (
        <span className="absolute right-[13%] bottom-[11%] grid grid-cols-2 gap-[3cqw]">
          {(Object.keys(suitIcons) as Suit[]).map((suit, index) => {
            const Icon = suitIcons[suit]
            return (
              <span key={suit} className="relative">
                <Icon
                  className={cn('size-[20cqw] fill-current', isRedSuit(suit) && 'text-suit-red')}
                />
                {!isStill && (
                  // A second color over the first one. Only the opacity changes, which is cheap.
                  <motion.span
                    className="absolute inset-0"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{
                      duration: 3.2,
                      delay: index * 0.8,
                      repeat: Infinity,
                      repeatDelay: 0.8,
                      ease: 'easeInOut',
                    }}
                  >
                    <Icon className="size-[20cqw] fill-current text-suit-wild" />
                  </motion.span>
                )}
              </span>
            )
          })}
        </span>
      ) : (
        <SuitIcon className="absolute right-[13%] bottom-[11%] size-[42cqw] fill-current" />
      )}
      {BadgeIcon && (
        <>
          {/* On the left, because the next card can cover the right side in a hand. */}
          <span
            className={cn(
              'absolute bottom-[8%] left-[7%] flex size-[30cqw] items-center justify-center',
              // The shape is different too, so color is not the only sign.
              EvolutionIcon
                ? 'rounded-[20%] bg-card-ink text-arcane'
                : 'rounded-full bg-primary text-primary-foreground',
            )}
          >
            <BadgeIcon className="size-[21cqw]" />
          </span>
          {/* Hidden on small cards, where the text would be too small to read. */}
          <span className="absolute inset-x-0 top-[42%] hidden text-center text-xs leading-none font-semibold text-card-ink @min-[4.5rem]:block">
            {getCardEffectName(card, t)}
          </span>
        </>
      )}
    </span>
  )
}
