import type { GameState, ModifierInstance, ScoringResult } from '@/engine'
import { handLabels } from '@/features/gameplay/labels'
import { getContributions } from '@/features/gameplay/score-breakdown'

const outcomeLabels: Record<GameState['status'], string | null> = {
  playing: null,
  roundWon: 'Round won',
  runWon: 'Run victory',
  runLost: 'Game over',
}

interface PlayAreaProps {
  status: GameState['status']
  /** The selected hand before it is played. */
  preview: ScoringResult | null
  lastPlayed: ScoringResult | null
  modifiers: ModifierInstance[]
}

export function PlayArea({ status, preview, lastPlayed, modifiers }: PlayAreaProps) {
  const outcome = outcomeLabels[status]
  const result = preview ?? lastPlayed

  return (
    <section
      aria-label="Play area"
      aria-live="polite"
      className="flex min-h-28 flex-1 flex-col items-center justify-center gap-1 rounded-lg border border-dashed p-4 text-center"
    >
      {outcome && <h2 className="text-2xl font-bold">{outcome}</h2>}
      {result && (
        <>
          <p className="text-sm text-muted-foreground">{preview ? 'Selected' : 'Last played'}</p>
          <p className="font-semibold">{handLabels[result.handType]}</p>
          <p className="tabular-nums">
            {result.totalChips} × {result.multiplier} = {result.finalScore.toLocaleString()}
          </p>
          <ul className="text-sm text-muted-foreground">
            {getContributions(result, modifiers).map(({ modifierId, text }) => (
              <li key={modifierId}>{text}</li>
            ))}
          </ul>
        </>
      )}
      {!result && status === 'playing' && (
        <p className="text-sm text-muted-foreground">Select cards to see their score.</p>
      )}
    </section>
  )
}
