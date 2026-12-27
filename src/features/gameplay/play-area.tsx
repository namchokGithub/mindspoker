import { motion } from 'motion/react'
import { useRef, type ReactNode, type RefObject } from 'react'

import { CardFace } from '@/components/cards/card-face'
import { getCardEffectName, getCardName } from '@/components/cards/card-name'
import { RollingNumber } from '@/components/rolling-number'
import type { TableBurst } from '@/components/scene/table-effects-layer'
import { Button } from '@/components/ui/button'
import { getEvolution } from '@/content/evolutions'
import {
  type Card,
  type EffectSource,
  type GameEvent,
  type GameState,
  type ScoringResult,
  type ScoringStep,
} from '@/engine'
import { PokerTable } from '@/features/gameplay/poker-table'
import { getContributions, type Contribution } from '@/features/gameplay/score-breakdown'
import type { Messages } from '@/i18n/en'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'
import { getModifierName } from '@/features/gameplay/modifier-text'

interface ShownHand {
  cardIds: string[]
  result: ScoringResult
}

type Sacrifice = Extract<GameEvent, { type: 'HAND_SACRIFICED' }>

interface PlayAreaProps {
  game: GameState
  /** The selected hand before it is played. */
  preview: ShownHand | null
  lastPlayed: ShownHand | null
  /** Shown until the player selects a card. */
  lastSacrifice: Sacrifice | null
  /** Money earned by the last discard. Shown until the player selects a card. */
  discardMoney: number
  /** The scoring step being shown, or undefined when there is no animation. */
  step: ScoringStep | undefined
  burst: TableBurst | null
  onSkip: () => void
}

function getHandLabel({ handType, handLevel }: ScoringResult, t: Messages): string {
  return t.handNames[handType] + t.levelSuffix(handLevel)
}

function getSourceName(source: EffectSource, { deck, modifiers }: GameState, t: Messages): string {
  return source.type === 'card'
    ? getCardEffectName(
        deck.find(({ id }) => id === source.cardId)!,
        t,
      )!
    : getModifierName(modifiers.find(({ id }) => id === source.modifierId)!.definitionId, t)
}

function getStepLabel(
  step: ScoringStep,
  result: ScoringResult,
  game: GameState,
  t: Messages,
): string {
  if (step.type === 'base') return getHandLabel(result, t)
  if (step.type === 'card') return t.effects.addChips(step.after.chips - step.before.chips)

  const text = step.type === 'retrigger' ? t.effects.again : t.effects[step.operation](step.amount)
  return `${getSourceName(step.source, game, t)}: ${text}`
}

interface ScoreNumbersProps {
  chips: number
  multiplier: number
  /** Missing during the scoring steps. */
  finalScore?: number
}

/** The same element for the preview, the steps, and the result, so its numbers keep counting. */
function ScoreNumbers({ chips, multiplier, finalScore }: ScoreNumbersProps) {
  return (
    <>
      <RollingNumber value={chips} /> × <RollingNumber value={multiplier} />
      {finalScore !== undefined && (
        <>
          {' = '}
          <strong className="text-gold">
            <RollingNumber value={finalScore} duration={0.4} />
          </strong>
        </>
      )}
    </>
  )
}

/** What the lines below the cards say. Every line keeps its height when it is empty. */
interface TableText {
  label: ReactNode
  score?: ReactNode
  /** What special cards and modifiers added to the score. */
  contributions?: Contribution[]
}

function getTableText(
  { game, preview, lastPlayed, lastSacrifice, discardMoney, step }: PlayAreaProps,
  t: Messages,
): TableText {
  const result = (preview ?? lastPlayed)?.result
  if (result && step) {
    return {
      label: getStepLabel(step, result, game, t),
      score: <ScoreNumbers chips={step.after.chips} multiplier={step.after.multiplier} />,
    }
  }
  if (result) {
    return {
      label: (
        <>
          <span className="font-normal">{preview ? t.table.selected : t.table.lastPlayed}: </span>
          {getHandLabel(result, t)}
        </>
      ),
      score: (
        <ScoreNumbers
          chips={result.totalChips}
          multiplier={result.multiplier}
          finalScore={result.finalScore}
        />
      ),
      contributions: getContributions(result, game, t),
    }
  }
  if (lastSacrifice) {
    return {
      label: t.sacrifice.done(t.handNames[lastSacrifice.handType]),
      score: (
        <span className="text-[0.8em] text-gold">
          {t.sacrifice.evolved(
            lastSacrifice.evolvedCardIds.length,
            t.evolutionNames[getEvolution(lastSacrifice.evolutionId).id],
          )}
        </span>
      ),
    }
  }
  return {
    label: game.status === 'playing' && t.table.empty,
    score: discardMoney > 0 && (
      <span className="text-[0.8em] text-gold">
        {t.evolutionNames.tribute}: {t.effects.addMoney(discardMoney)}
      </span>
    ),
  }
}

/** The cards on the table and their score. Its rows never move or grow. */
export function PlayArea(props: PlayAreaProps) {
  const t = useMessages()
  const { game, preview, lastPlayed, lastSacrifice, step, burst, onSkip } = props
  const shown = preview ?? lastPlayed
  const cardsRef = useRef<HTMLUListElement>(null)
  // A high card is what is left when the cards make nothing. After the scoring, the magic is used up.
  const handType = (preview || step) && shown?.result.handType
  const awakenedBy = handType && handType !== 'highCard' ? handType : null
  const { label, score, contributions = [] } = getTableText(props, t)
  const activeCardId =
    step?.type === 'card' || step?.type === 'retrigger'
      ? step.cardId
      : step?.type === 'effect'
        ? step.card?.cardId
        : undefined

  return (
    <section aria-label={t.table.label} aria-live={step ? 'off' : 'polite'} className="h-full">
      <PokerTable burst={burst} awakenedBy={awakenedBy} cardsRef={cardsRef}>
        <div className="table-rows">
          <TableCards
            listRef={cardsRef}
            label={preview ? t.table.selectedCards : t.table.playedCards}
            cards={((shown ?? lastSacrifice)?.cardIds ?? []).map((cardId) =>
              game.deck.find(({ id }) => id === cardId)!,
            )}
            slotCount={game.config.maxSelectedCards}
            highlightedCardIds={shown?.result.scoringCardIds ?? lastSacrifice?.evolvedCardIds ?? []}
            popsIn={!shown && lastSacrifice !== null}
            activeCardId={activeCardId}
          />
          <p className="max-w-full self-center truncate px-2 text-[length:clamp(0.875rem,min(7cqh,4.2cqw),1.25rem)] leading-tight font-semibold">
            {label}
          </p>
          <p className="max-w-full self-center truncate px-2 font-score text-[length:clamp(1.125rem,min(10cqh,5.6cqw),2.25rem)] leading-tight font-bold tabular-nums">
            {score}
          </p>
          {step ? (
            <Button variant="ghost" className="h-11 min-w-24 px-6" onClick={onSkip}>
              {t.table.skip}
            </Button>
          ) : (
            contributions.length > 0 && (
              // Focusable, so the list can be scrolled with the keyboard.
              <ul
                tabIndex={0}
                aria-label={t.table.breakdown}
                className="flex w-full max-w-[min(100%,max(24rem,125cqh))] flex-wrap content-start justify-center gap-x-3 overflow-y-auto rounded-md mask-[linear-gradient(to_bottom,black_calc(100%-0.75rem),transparent)] px-3 pb-3 text-xs outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset wide:text-sm"
              >
                {contributions.map(({ id, text }) => (
                  <li key={id}>{text}</li>
                ))}
              </ul>
            )
          )}
        </div>
      </PokerTable>
    </section>
  )
}

interface TableCardsProps {
  listRef: RefObject<HTMLUListElement | null>
  label: string
  cards: Card[]
  /** Empty slots show how many cards can be selected. */
  slotCount: number
  /** Other cards are dimmed. */
  highlightedCardIds: string[]
  activeCardId: string | undefined
  /** Animates the highlighted cards when they appear. */
  popsIn: boolean
}

function TableCards({
  listRef,
  label,
  cards,
  slotCount,
  highlightedCardIds,
  activeCardId,
  popsIn,
}: TableCardsProps) {
  const t = useMessages()
  return (
    // Not announced, because the hand buttons and the score already are.
    <ul ref={listRef} aria-label={label} aria-live="off" className="flex gap-[min(1.6cqw,0.75rem)]">
      {cards.map((card) => (
        <li
          key={card.id}
          aria-label={getCardName(card, t)}
          className={cn(
            'w-(--table-card) transition-transform duration-150 motion-reduce:transition-none',
            !highlightedCardIds.includes(card.id) && 'brightness-60',
            card.id === activeCardId && '-translate-y-1 wide:-translate-y-2',
          )}
        >
          <motion.span
            // A new key plays the animation again.
            key={String(popsIn)}
            className="block"
            initial={popsIn && highlightedCardIds.includes(card.id) ? { scale: 0.6 } : false}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 14 }}
          >
            <CardFace card={card} className={cn(card.id === activeCardId && 'ring-3 ring-gold')} />
          </motion.span>
        </li>
      ))}
      {Array.from({ length: Math.max(slotCount - cards.length, 0) }, (_, index) => (
        <li
          key={index}
          aria-hidden
          className="aspect-5/7 w-(--table-card) rounded-lg border border-dashed border-card-edge/50 bg-background/15"
        />
      ))}
    </ul>
  )
}
