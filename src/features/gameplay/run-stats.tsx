import type { ReactNode } from 'react'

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

/** The scoreboard of the round. Its size never depends on the numbers. */
export function RunStats({ game, score, targetScore, money, isColumn }: RunStatsProps) {
  const t = useMessages()
  const { config, round } = game
  const isEndless = round > config.rounds.length

  const roundStat = (
    <Stat label={t.game.round}>{isEndless ? round : `${round}/${config.rounds.length}`}</Stat>
  )
  const targetStat = (
    <Stat label={t.game.target} divider="diamond">
      {formatCompact(targetScore)}
    </Stat>
  )
  const scoreStat = (
    <Stat label={t.game.score} divider={isColumn ? 'line' : 'diamond'} isMain>
      <span data-score="total" className="inline-block">
        <RollingNumber value={score} from={score} duration={0.4} />
      </span>
    </Stat>
  )
  const handsStat = (
    <Stat label={t.game.hands} divider={isColumn ? undefined : 'diamond'}>
      {game.playsRemaining}
    </Stat>
  )
  const discardsStat = (
    <Stat label={t.game.discards} divider={isColumn ? 'line' : 'diamond'}>
      {game.discardsRemaining}
    </Stat>
  )

  return (
    <div className="relative isolate h-full">
      <Frame isLit={score >= targetScore} hasSideDiamonds={!isColumn} />
      {/* The columns with long numbers or labels are wider. */}
      {isColumn ? (
        <dl className="grid h-full grid-cols-[2fr_3fr] grid-rows-3 px-1.25 pt-1.5 pb-2 text-[0.8125rem]">
          {roundStat}
          {targetStat}
          {handsStat}
          {scoreStat}
          <Stat label={t.game.money}>${money}</Stat>
          {discardsStat}
        </dl>
      ) : (
        <dl className="grid h-full grid-cols-[4fr_6fr_7fr_4fr_5fr] px-2 py-1.25 text-sm min-[24rem]:text-base wide:grid-cols-5 wide:px-3 wide:text-lg tall:wide:text-xl">
          {roundStat}
          {targetStat}
          {scoreStat}
          {handsStat}
          {discardsStat}
        </dl>
      )}
      <Progress value={Math.min(score / targetScore, 1)} />
    </div>
  )
}

interface StatProps {
  label: string
  /** The line on the left. */
  divider?: 'line' | 'diamond'
  isMain?: boolean
  children: ReactNode
}

function Stat({ label, divider, isMain = false, children }: StatProps) {
  return (
    <div
      className={cn(
        'relative flex min-h-0 min-w-0 flex-col items-center justify-center whitespace-nowrap',
        isMain && 'bg-linear-to-b from-gold/20 to-gold/5',
      )}
    >
      {divider && (
        <span
          aria-hidden
          className="absolute inset-y-0 left-0 w-px bg-linear-to-b from-gold/70 to-gold/25"
        >
          {divider === 'diamond' && <Diamond className="top-0 left-1/2 -translate-1/2" />}
        </span>
      )}
      <dt className="text-xs leading-tight text-muted-foreground">{label}</dt>
      <dd className="font-heading leading-[1.2] font-extrabold tabular-nums">
        {isMain ? (
          <span className="text-[1.15em] leading-none text-[color-mix(in_oklab,var(--gold),var(--gold-light)_40%)]">
            {children}
          </span>
        ) : (
          children
        )}
      </dd>
    </div>
  )
}

function Diamond({ className }: { className: string }) {
  return <span className={cn('absolute size-1.5 rotate-45 bg-gold', className)} />
}

/** Two gold lines around plum. Each layer covers the middle of the one before it. */
function Frame({ isLit, hasSideDiamonds }: { isLit: boolean; hasSideDiamonds: boolean }) {
  const fade = 'transition-opacity duration-500 motion-reduce:transition-none'

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <div className={cn('absolute -inset-0.5 blur-[0.4375rem]', fade, !isLit && 'opacity-0')}>
        <div className="chamfered size-full bg-gold [--cut:11px] motion-safe:animate-glow" />
      </div>
      <div className="chamfered absolute inset-0 bg-linear-to-b from-gold to-[color-mix(in_oklab,var(--gold),var(--gold-deep)_60%)] [--cut:10px]" />
      <div
        className={cn(
          'chamfered absolute inset-0 bg-gold-light [--cut:10px]',
          fade,
          !isLit && 'opacity-0',
        )}
      />
      <div className="chamfered absolute inset-[1.5px] bg-background [--cut:9.1px]" />
      <div className="chamfered absolute inset-1 bg-gold/50 [--cut:7.7px]" />
      <div className="chamfered absolute inset-[5px] bg-linear-to-b from-card to-background [--cut:7.1px]" />
      {hasSideDiamonds && (
        <>
          {' '}
          <Diamond className="top-1/2 left-[4.5px] -translate-1/2" />
          <Diamond className="top-1/2 right-[4.5px] translate-x-1/2 -translate-y-1/2" />
        </>
      )}
    </div>
  )
}

/** A line of light in the bottom edge of the frame. The numbers say the same. */
function Progress({ value }: { value: number }) {
  return (
    <div
      aria-hidden
      // Leaves room for the glow, except on the left, where the line comes from.
      className="absolute inset-x-3 bottom-0 h-0.75 bg-hall-shadow [clip-path:inset(-0.5rem_-0.5rem_-0.5rem_0)]"
    >
      <div
        className={cn(
          'h-full bg-linear-to-r from-gold-deep via-gold to-gold-light shadow-[0_0_0.375rem_var(--gold)] transition-[translate] duration-450 ease-out motion-reduce:transition-none',
          value === 0 && 'shadow-none',
        )}
        style={{ translate: `${(value - 1) * 100}%` }}
      >
        {value > 0 && (
          <Diamond className="top-1/2 right-0 translate-x-1/2 -translate-y-1/2 bg-gold-light shadow-[0_0_0.5rem_0.125rem_var(--gold)]" />
        )}
      </div>
    </div>
  )
}
