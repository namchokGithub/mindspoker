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
import { StatusButton } from '@/features/gameplay/status-button'
import { useMessages } from '@/i18n/use-messages'
import { formatCompact, formatNumber } from '@/lib/format-number'
import { cn } from '@/lib/utils'

const opponentIcons: Record<OpponentId, LucideIcon> = {
  gatekeeper: DoorClosedLocked,
  moneylender: Scale,
  gravedigger: Shovel,
  'past-self': Ghost,
}

interface OpponentStatusProps {
  game: GameState
  /** The part of the opponent that the player may see now. */
  opponent: OpponentState
}

/** The opponent of the current round and its cards. The rule is in the dialog. */
export function OpponentStatus({ game, opponent }: OpponentStatusProps) {
  const t = useMessages()
  const { id } = getOpponent(opponent.definitionId)
  const { revealedCards, hiddenCards } = opponent
  const latest = revealedCards.at(-1)
  const raise = formatNumber(getRaise(game, id))

  return (
    <>
      <StatusButton
        icon={opponentIcons[id]}
        title={t.opponentNames[id]}
        detail={t.opponent.highest(formatCompact(getMaxTargetScore({ ...game, opponent })))}
        description={t.opponent.rule(t.opponentCards[id], raise)}
        aside={<MiniCards opponent={opponent} />}
        className="flex-3"
      >
        <div className="flex flex-col gap-3">
          <p>{t.opponent.howItWorks}</p>
          <ul aria-label={t.opponent.cards} className="flex flex-wrap gap-2 p-1">
            {revealedCards.map((card, index) => (
              <li
                key={index}
                aria-label={t.opponent.card(getCardName(card, t), card.isRaise)}
                className="relative w-14"
              >
                <CardFace card={card} className={getRaiseClass(card)} />
                {card.isRaise && <RaiseMark />}
              </li>
            ))}
            {hiddenCards.map((_, index) => (
              <li key={index} aria-label={t.opponent.hiddenCard} className="w-14">
                <CardBack />
              </li>
            ))}
          </ul>
        </div>
      </StatusButton>
      <p aria-live="polite" className="sr-only">
        {latest &&
          t.opponent.revealed(
            t.opponentNames[id],
            getCardName(latest, t),
            latest.isRaise ? raise : null,
          )}
      </p>
    </>
  )
}

/** Decoration for the status button. The dialog has the names of the cards. */
function MiniCards({ opponent: { revealedCards, hiddenCards } }: { opponent: OpponentState }) {
  return (
    <span aria-hidden className="flex shrink-0 gap-0.5 min-[24rem]:gap-1 [perspective:20rem]">
      <AnimatePresence initial={false}>
        {revealedCards.map((card, index) => (
          <motion.span
            key={`revealed-${index}`}
            initial={{ rotateY: 90 }}
            animate={{ rotateY: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="relative w-6.5"
          >
            <CardFace isCompact card={card} className={getRaiseClass(card)} />
            {card.isRaise && <RaiseMark />}
          </motion.span>
        ))}
      </AnimatePresence>
      {hiddenCards.map((_, index) => (
        <span key={`hidden-${revealedCards.length + index}`} className="w-6.5">
          <CardBack className="rounded-sm" />
        </span>
      ))}
    </span>
  )
}

const getRaiseClass = ({ isRaise }: { isRaise: boolean }) =>
  isRaise ? 'ring-2 ring-gold' : 'brightness-60'

function RaiseMark() {
  return (
    <span
      aria-hidden
      className="absolute -top-1 -right-1 rounded-full bg-gold p-px text-gold-foreground"
    >
      <ArrowUp className="size-3" strokeWidth={3} />
    </span>
  )
}

function CardBack({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'flex aspect-5/7 w-full items-center justify-center rounded-lg border border-card-edge bg-primary',
        className,
      )}
    >
      <CircleHelp aria-hidden className="size-4 text-primary-foreground" />
    </span>
  )
}

/** The result of the round that was just won. */
export function OpponentBeaten({ game }: { game: GameState }) {
  const t = useMessages()
  const { id } = getOpponent(game.opponent!.definitionId)
  const { money } = getOpponentDefinition(game.config, id)

  return (
    <p className="flex items-center justify-center gap-1.5 text-center text-sm font-semibold text-gold">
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
      className="flex items-center gap-3 rounded-lg panel border-gold p-3"
    >
      <Icon aria-hidden className="size-6 shrink-0 text-gold" />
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
