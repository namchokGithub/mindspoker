import {
  ArrowUp,
  CircleCheck,
  CircleHelp,
  DoorClosedLocked,
  Ghost,
  Scale,
  Shovel,
  type LucideIcon,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { CardFace } from '@/components/cards/card-face'
import { getCardName } from '@/components/cards/card-name'
import { getOpponent, type OpponentId } from '@/content/opponents'
import {
  getMaxTargetScore,
  getOpponentDefinition,
  getRaise,
  getTargetScore,
  type GameState,
  type OpponentState,
} from '@/engine'
import { useMessages } from '@/i18n/use-messages'
import { formatNumber } from '@/lib/format-number'
import { cn } from '@/lib/utils'

const opponentIcons: Record<OpponentId, LucideIcon> = {
  gatekeeper: DoorClosedLocked,
  moneylender: Scale,
  gravedigger: Shovel,
  'past-self': Ghost,
}

interface OpponentPanelProps {
  game: GameState
  /** The part of the opponent that the player may see now. */
  opponent: OpponentState
}

/** The opponent of the current round, with its rule and cards. */
export function OpponentPanel({ game, opponent }: OpponentPanelProps) {
  const t = useMessages()
  const { id } = getOpponent(opponent.definitionId)
  const Icon = opponentIcons[id]
  const { revealedCards, hiddenCards } = opponent
  const latest = revealedCards.at(-1)
  const raise = formatNumber(getRaise(game, id))

  return (
    <section
      aria-label={t.opponent.label}
      className="flex items-center gap-2 rounded-xl border bg-card px-3 py-2"
    >
      <Icon aria-hidden className="size-6 shrink-0 text-primary" />
      <div className="min-w-0 flex-1 text-sm">
        <h2 className="font-sans font-semibold">{t.opponentNames[id]}</h2>
        <p className="text-muted-foreground">
          {t.opponent.rule(t.opponentCards[id], raise)}
          <span className="block">
            {t.opponent.highest(formatNumber(getMaxTargetScore({ ...game, opponent })))}
          </span>
        </p>
        <p aria-live="polite" className="sr-only">
          {latest &&
            t.opponent.revealed(
              t.opponentNames[id],
              getCardName(latest, t),
              latest.isRaise ? raise : null,
            )}
        </p>
      </div>
      <ul aria-label={t.opponent.cards} className="flex shrink-0 gap-1 [perspective:20rem]">
        <AnimatePresence initial={false}>
          {revealedCards.map((card, index) => (
            <motion.li
              key={`revealed-${index}`}
              aria-label={t.opponent.card(getCardName(card, t), card.isRaise)}
              initial={{ rotateY: 90 }}
              animate={{ rotateY: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="relative w-8 sm:w-9"
            >
              <CardFace
                card={card}
                className={cn(card.isRaise ? 'ring-2 ring-primary' : 'brightness-60')}
              />
              {card.isRaise && (
                <span
                  aria-hidden
                  className="absolute -top-1.5 -right-1.5 rounded-full bg-primary p-0.5 text-primary-foreground"
                >
                  <ArrowUp className="size-3" strokeWidth={3} />
                </span>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
        {hiddenCards.map((_, index) => (
          <li
            key={`hidden-${revealedCards.length + index}`}
            aria-label={t.opponent.hiddenCard}
            className="flex aspect-5/7 w-8 items-center justify-center rounded-lg border border-card-edge bg-secondary sm:w-9"
          >
            <CircleHelp aria-hidden className="size-4 text-secondary-foreground" />
          </li>
        ))}
      </ul>
    </section>
  )
}

/** The result of the round that was just won. */
export function OpponentBeaten({ game }: { game: GameState }) {
  const t = useMessages()
  const { id } = getOpponent(game.opponent!.definitionId)
  const { money } = getOpponentDefinition(game.config, id)

  return (
    <p className="flex items-center justify-center gap-1.5 text-center text-sm font-semibold text-primary">
      <CircleCheck aria-hidden className="size-4 shrink-0" />
      {t.opponent.beaten(t.opponentNames[id], money)}
    </p>
  )
}

/** Shown while shopping, so the player can prepare. */
export function NextOpponent({ game, definitionId }: { game: GameState; definitionId: string }) {
  const t = useMessages()
  const { id } = getOpponent(definitionId)
  const Icon = opponentIcons[id]
  const next = { config: game.config, round: game.round + 1 }

  return (
    <section
      aria-labelledby="next-opponent"
      className="flex items-center gap-3 rounded-lg border border-primary bg-card p-3"
    >
      <Icon aria-hidden className="size-6 shrink-0 text-primary" />
      <div>
        <h2 id="next-opponent" className="font-sans font-semibold">
          {t.opponent.next(t.opponentNames[id])}
        </h2>
        <p className="text-sm text-muted-foreground">
          {t.opponent.start(formatNumber(getTargetScore(next.config, next.round)))}
          <span className="block">
            {t.opponent.rule(t.opponentCards[id], formatNumber(getRaise(next, id)))}
          </span>
          {t.opponent.howItWorks}
        </p>
      </div>
    </section>
  )
}
