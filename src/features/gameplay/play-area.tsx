import { CardFace } from '@/components/cards/card-face'
import { getCardName } from '@/components/cards/card-name'
import { Button } from '@/components/ui/button'
import { getEnhancement } from '@/content/enhancements'
import { getModifier } from '@/content/modifiers'
import {
  getTargetScore,
  type Card,
  type EffectSource,
  type GameState,
  type ScoringResult,
  type ScoringStep,
} from '@/engine'
import { formatNumber } from '@/features/gameplay/format-number'
import { handLabels } from '@/features/gameplay/labels'
import { PokerTable } from '@/features/gameplay/poker-table'
import { getContributions } from '@/features/gameplay/score-breakdown'
import { cn } from '@/lib/utils'

const outcomeLabels: Record<GameState['status'], string | null> = {
  playing: null,
  roundWon: 'Round won',
  runWon: 'Run victory',
  runLost: 'Game over',
}

const operationLabels = {
  addChips: (amount: number) => `+${amount} chips`,
  addMultiplier: (amount: number) => `+${amount} multiplier`,
  timesMultiplier: (amount: number) => `×${amount} multiplier`,
}

interface ShownHand {
  cardIds: string[]
  result: ScoringResult
}

interface PlayAreaProps {
  game: GameState
  /** The selected hand before it is played. */
  preview: ShownHand | null
  lastPlayed: ShownHand | null
  /** The scoring step being shown, or undefined when there is no animation. */
  step: ScoringStep | undefined
  onSkip: () => void
  /** Shown on the empty table, where narrow screens have room for it. */
  challengeRule?: string
  /** Missing when the player cannot move on yet. */
  nextAction?: { label: string; onClick: () => void }
}

function getHandLabel({ handType, handLevel }: ScoringResult): string {
  return `${handLabels[handType]}, level ${handLevel}`
}

function getSourceName(source: EffectSource, { deck, modifiers }: GameState): string {
  return source.type === 'card'
    ? getEnhancement(deck.find(({ id }) => id === source.cardId)!.enhancementId!).name
    : getModifier(modifiers.find(({ id }) => id === source.modifierId)!.definitionId).name
}

function getStepLabel(step: ScoringStep, result: ScoringResult, game: GameState): string {
  if (step.type === 'base') return getHandLabel(result)
  if (step.type === 'card') return `+${step.after.chips - step.before.chips} chips`

  const text = step.type === 'retrigger' ? 'again' : operationLabels[step.operation](step.amount)
  return `${getSourceName(step.source, game)}: ${text}`
}

export function PlayArea({
  game,
  preview,
  lastPlayed,
  step,
  onSkip,
  challengeRule,
  nextAction,
}: PlayAreaProps) {
  const outcome = step ? null : outcomeLabels[game.status]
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
      aria-label="Play area"
      aria-live={step ? 'off' : 'polite'}
      className="flex flex-1 flex-col items-center justify-center text-center"
    >
      <PokerTable isPlaying={game.status === 'playing' || step !== undefined}>
        {outcome && <h2 className="text-2xl font-bold text-primary tall:sm:text-4xl">{outcome}</h2>}
        {outcome && game.status === 'runLost' && (
          <p>
            You scored {formatNumber(game.score)} of{' '}
            {formatNumber(getTargetScore(game.config, game.round))} in round {game.round}.
          </p>
        )}
        {nextAction && (
          <Button autoFocus className="my-2 h-11 px-6" onClick={nextAction.onClick}>
            {nextAction.label}
          </Button>
        )}

        {(shown || game.status === 'playing') && (
          <TableCards
            label={preview ? 'Selected cards' : 'Played cards'}
            cards={(shown?.cardIds ?? []).map((cardId) =>
              game.deck.find(({ id }) => id === cardId)!,
            )}
            slotCount={game.config.maxSelectedCards}
            scoringCardIds={result?.scoringCardIds ?? []}
            activeCardId={activeCardId}
          />
        )}

        {result && step && (
          <>
            <p className="font-medium">{getStepLabel(step, result, game)}</p>
            <p className="text-2xl font-semibold tabular-nums tall:sm:text-4xl">
              {formatNumber(step.after.chips)} × {formatNumber(step.after.multiplier)}
            </p>
            <Button variant="ghost" className="h-11 px-6" onClick={onSkip}>
              Skip
            </Button>
          </>
        )}

        {result && !step && (
          <>
            <p className="font-semibold tall:sm:text-xl">
              <span className="font-normal">{preview ? 'Selected' : 'Last played'}: </span>
              {getHandLabel(result)}
            </p>
            <p className="text-lg tabular-nums tall:sm:text-3xl">
              {formatNumber(result.totalChips)} × {formatNumber(result.multiplier)} ={' '}
              <strong className="text-primary">{formatNumber(result.finalScore)}</strong>
            </p>
            <ul className="text-sm">
              {getContributions(result, game).map(({ id, text }) => (
                <li key={id}>{text}</li>
              ))}
            </ul>
          </>
        )}

        {!result && game.status === 'playing' && (
          <>
            <p>Select cards to see their score.</p>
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
  scoringCardIds: string[]
  activeCardId: string | undefined
}

function TableCards({ label, cards, slotCount, scoringCardIds, activeCardId }: TableCardsProps) {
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
          aria-label={getCardName(card)}
          className={cn(
            slotClass,
            'transition-transform duration-150 motion-reduce:transition-none',
            !scoringCardIds.includes(card.id) && 'brightness-60',
            card.id === activeCardId && '-translate-y-2',
          )}
        >
          <CardFace card={card} className={cn(card.id === activeCardId && 'ring-3 ring-primary')} />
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
