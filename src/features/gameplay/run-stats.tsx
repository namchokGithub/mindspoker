import { RollingNumber } from '@/components/rolling-number'
import type { GameState } from '@/engine'
import { useMessages } from '@/i18n/use-messages'
import { formatCompact } from '@/lib/format-number'
import { cn } from '@/lib/utils'

interface RunStatsProps {
  game: GameState
  /** The score, target, and money that the player may see now. */
  score: number
  targetScore: number
  money: number
  /** Uses two columns, and adds the money that the header has no room for. */
  isColumn: boolean
}

export function RunStats({ game, score, targetScore, money, isColumn }: RunStatsProps) {
  const t = useMessages()
  const { config, round } = game
  const isEndless = round > config.rounds.length
  const stats = [
    { label: t.game.round, value: isEndless ? round : `${round}/${config.rounds.length}` },
    { label: t.game.target, value: formatCompact(targetScore) },
    {
      label: t.game.score,
      value: (
        <span data-score="total" className="inline-block">
          <RollingNumber value={score} from={score} duration={0.4} pops />
        </span>
      ),
    },
    { label: t.game.hands, value: game.playsRemaining },
    { label: t.game.discards, value: game.discardsRemaining },
    ...(isColumn ? [{ label: t.game.money, value: `$${money}` }] : []),
  ]

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl panel">
      <dl className={cn('grid min-h-0 flex-1', isColumn ? 'grid-cols-2' : 'grid-cols-5 divide-x')}>
        {stats.map(({ label, value }) => (
          <div key={label} className="flex flex-col justify-center text-center leading-tight">
            <dt className="text-xs leading-tight text-muted-foreground">{label}</dt>
            <dd
              className={cn(
                'font-score text-sm leading-tight font-bold tabular-nums',
                !isColumn && 'min-[24rem]:text-base wide:text-lg wide:leading-tight',
              )}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
      {/* The numbers above say the same. */}
      <div aria-hidden className="h-1 shrink-0 bg-background">
        <div
          className="h-full origin-left bg-gold transition-transform duration-300 motion-reduce:transition-none"
          style={{ transform: `scaleX(${Math.min(score / targetScore, 1)})` }}
        />
      </div>
    </div>
  )
}
