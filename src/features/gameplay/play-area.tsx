import { CardFace } from '@/components/cards/card-face'
import { Button } from '@/components/ui/button'
import { getModifier } from '@/content/modifiers'
import type { Card, GameState, ScoringResult, ScoringStep } from '@/engine'
import { handLabels } from '@/features/gameplay/labels'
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

interface PlayAreaProps {
  game: GameState
  /** The selected hand before it is played. */
  preview: ScoringResult | null
  lastPlayed: { cardIds: string[]; result: ScoringResult } | null
  /** The scoring step being shown, or undefined when there is no animation. */
  step: ScoringStep | undefined
  onSkip: () => void
  /** Missing when the next round cannot start yet. */
  onNextRound?: () => void
}

function getHandLabel({ handType, handLevel }: ScoringResult): string {
  return `${handLabels[handType]}, level ${handLevel}`
}

function getStepLabel(step: ScoringStep, result: ScoringResult, game: GameState): string {
  if (step.type === 'base') return getHandLabel(result)
  if (step.type === 'card') return `+${step.after.chips - step.before.chips} chips`

  const { modifierId } = step.source
  const { definitionId } = game.modifiers.find(({ id }) => id === modifierId)!
  const text = step.type === 'retrigger' ? 'again' : operationLabels[step.operation](step.amount)
  return `${getModifier(definitionId).name}: ${text}`
}

export function PlayArea({ game, preview, lastPlayed, step, onSkip, onNextRound }: PlayAreaProps) {
  const outcome = step ? null : outcomeLabels[game.status]
  const result = preview ?? lastPlayed?.result
  const playedCards = (preview ? [] : (lastPlayed?.cardIds ?? [])).map((cardId) =>
    game.deck.find(({ id }) => id === cardId)!,
  )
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
      className="relative flex min-h-48 flex-1 flex-col items-center justify-center gap-1 rounded-xl border bg-card/60 p-4 text-center"
    >
      {outcome && <h2 className="text-2xl font-bold text-primary">{outcome}</h2>}
      {onNextRound && (
        <Button autoFocus className="my-2 h-11 px-6" onClick={onNextRound}>
          Next round
        </Button>
      )}

      {result && playedCards.length > 0 && (
        <PlayedCards
          cards={playedCards}
          scoringCardIds={result.scoringCardIds}
          activeCardId={activeCardId}
        />
      )}

      {result && step && (
        <>
          <p className="font-medium">{getStepLabel(step, result, game)}</p>
          <p className="text-2xl font-semibold tabular-nums">
            {step.after.chips} × {step.after.multiplier}
          </p>
          <Button variant="ghost" className="absolute top-1 right-1 h-11" onClick={onSkip}>
            Skip
          </Button>
        </>
      )}

      {result && !step && (
        <>
          <p className="text-sm text-muted-foreground">{preview ? 'Selected' : 'Last played'}</p>
          <p className="font-semibold">{getHandLabel(result)}</p>
          <p className="tabular-nums">
            {result.totalChips} × {result.multiplier} ={' '}
            <strong>{result.finalScore.toLocaleString()}</strong>
          </p>
          <ul className="text-sm text-muted-foreground">
            {getContributions(result, game.modifiers).map(({ modifierId, text }) => (
              <li key={modifierId}>{text}</li>
            ))}
          </ul>
        </>
      )}

      {!result && game.status === 'playing' && (
        <p className="text-sm text-muted-foreground">Select cards to see their score.</p>
      )}
    </section>
  )
}

interface PlayedCardsProps {
  cards: Card[]
  scoringCardIds: string[]
  activeCardId: string | undefined
}

function PlayedCards({ cards, scoringCardIds, activeCardId }: PlayedCardsProps) {
  return (
    <ul aria-label="Played cards" className="flex gap-1.5 pt-2 pb-1">
      {cards.map((card) => (
        <li
          key={card.id}
          aria-label={`${card.rank} of ${card.suit}`}
          className={cn(
            'w-11 transition-transform duration-150 motion-reduce:transition-none sm:w-14',
            !scoringCardIds.includes(card.id) && 'opacity-50',
            card.id === activeCardId && '-translate-y-2',
          )}
        >
          <CardFace card={card} className={cn(card.id === activeCardId && 'ring-3 ring-primary')} />
        </li>
      ))}
    </ul>
  )
}
