import { motion } from 'motion/react'

import { CardFace } from '@/components/cards/card-face'
import { getCardEffectName, getCardName } from '@/components/cards/card-name'
import { Button } from '@/components/ui/button'
import { getEvolution } from '@/content/evolutions'
import {
  getTargetScore,
  type Card,
  type EffectSource,
  type GameEvent,
  type GameState,
  type ScoringResult,
  type ScoringStep,
} from '@/engine'
import { PokerTable } from '@/features/gameplay/poker-table'
import { getContributions } from '@/features/gameplay/score-breakdown'
import type { Messages } from '@/i18n/en'
import { useMessages } from '@/i18n/use-messages'
import { formatNumber } from '@/lib/format-number'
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
  onSkip: () => void
  /** Shown on the empty table, where narrow screens have room for it. */
  challengeRule?: string
  /** Missing when the player cannot move on yet. */
  nextAction?: { label: string; onClick: () => void }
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

export function PlayArea({
  game,
  preview,
  lastPlayed,
  lastSacrifice,
  discardMoney,
  step,
  onSkip,
  challengeRule,
  nextAction,
}: PlayAreaProps) {
  const t = useMessages()
  const outcome = step || game.status === 'playing' ? null : t.table[game.status]
  const shown = preview ?? lastPlayed
  const result = shown?.result
  const activeCardId =
    step?.type === 'card' || step?.type === 'retrigger'
      ? step.cardId
      : step?.type === 'effect'
        ? step.card?.cardId
        : undefined

  return (
    <section
      aria-label={t.table.label}
      aria-live={step ? 'off' : 'polite'}
      className="flex flex-1 flex-col items-center justify-center text-center"
    >
      <PokerTable isPlaying={game.status === 'playing' || step !== undefined}>
        {outcome && <h2 className="text-2xl font-bold text-primary tall:sm:text-4xl">{outcome}</h2>}
        {outcome && game.status === 'runLost' && (
          <p>
            {t.table.lostSummary(
              formatNumber(game.score),
              formatNumber(getTargetScore(game.config, game.round)),
              game.round,
            )}
          </p>
        )}
        {nextAction && (
          <Button autoFocus className="my-2 h-11 px-6" onClick={nextAction.onClick}>
            {nextAction.label}
          </Button>
        )}

        {(shown || game.status === 'playing') && (
          <TableCards
            label={preview ? t.table.selectedCards : t.table.playedCards}
            cards={((shown ?? lastSacrifice)?.cardIds ?? []).map((cardId) =>
              game.deck.find(({ id }) => id === cardId)!,
            )}
            slotCount={game.config.maxSelectedCards}
            highlightedCardIds={result?.scoringCardIds ?? lastSacrifice?.evolvedCardIds ?? []}
            popsIn={!result && lastSacrifice !== null}
            activeCardId={activeCardId}
          />
        )}

        {result && step && (
          <>
            <p className="font-medium">{getStepLabel(step, result, game, t)}</p>
            <p className="font-score text-2xl font-bold tabular-nums tall:sm:text-4xl">
              {formatNumber(step.after.chips)} × {formatNumber(step.after.multiplier)}
            </p>
            <Button variant="ghost" className="h-11 px-6" onClick={onSkip}>
              {t.table.skip}
            </Button>
          </>
        )}

        {result && !step && (
          <>
            <p className="font-semibold tall:sm:text-xl">
              <span className="font-normal">
                {preview ? t.table.selected : t.table.lastPlayed}:{' '}
              </span>
              {getHandLabel(result, t)}
            </p>
            <p className="font-score text-lg font-bold tabular-nums tall:sm:text-3xl">
              {formatNumber(result.totalChips)} × {formatNumber(result.multiplier)} ={' '}
              <strong className="text-primary">{formatNumber(result.finalScore)}</strong>
            </p>
            <ul className="text-sm">
              {getContributions(result, game, t).map(({ id, text }) => (
                <li key={id}>{text}</li>
              ))}
            </ul>
          </>
        )}

        {!result && lastSacrifice && (
          <>
            <p className="font-semibold tall:sm:text-xl">
              {t.sacrifice.done(t.handNames[lastSacrifice.handType])}
            </p>
            <p className="text-primary tall:sm:text-lg">
              {t.sacrifice.evolved(
                lastSacrifice.evolvedCardIds.length,
                t.evolutionNames[getEvolution(lastSacrifice.evolutionId).id],
              )}
            </p>
          </>
        )}

        {!result && !lastSacrifice && game.status === 'playing' && (
          <>
            {discardMoney > 0 && (
              <p className="font-semibold text-primary tall:sm:text-xl">
                {t.evolutionNames.tribute}: {t.effects.addMoney(discardMoney)}
              </p>
            )}
            <p>{t.table.empty}</p>
            {challengeRule && <p className="text-sm sm:hidden">{challengeRule}</p>}
          </>
        )}
      </PokerTable>
    </section>
  )
}

interface TableCardsProps {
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
  label,
  cards,
  slotCount,
  highlightedCardIds,
  activeCardId,
  popsIn,
}: TableCardsProps) {
  const t = useMessages()
  const slotClass = 'w-10 min-[360px]:w-11 sm:w-14 tall:md:w-20'

  return (
    // Not announced, because the hand buttons and the score already are.
    <ul
      aria-label={label}
      aria-live="off"
      className="flex gap-1.5 pt-2 pb-1 tall:md:gap-3 tall:md:pb-4"
    >
      {cards.map((card) => (
        <li
          key={card.id}
          aria-label={getCardName(card, t)}
          className={cn(
            slotClass,
            'transition-transform duration-150 motion-reduce:transition-none',
            !highlightedCardIds.includes(card.id) && 'brightness-60',
            card.id === activeCardId && '-translate-y-2',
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
            <CardFace
              card={card}
              className={cn(card.id === activeCardId && 'ring-3 ring-primary')}
            />
          </motion.span>
        </li>
      ))}
      {Array.from({ length: Math.max(slotCount - cards.length, 0) }, (_, index) => (
        <li
          key={index}
          aria-hidden
          className={cn(
            slotClass,
            'aspect-5/7 rounded-lg border border-dashed border-card-edge/50 bg-background/15',
          )}
        />
      ))}
    </ul>
  )
}
