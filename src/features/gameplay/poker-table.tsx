import type { ReactNode, Ref } from 'react'

import { TableEffects, type TableEffectsProps } from '@/components/scene/table-effects-layer'
import { DeckPile } from '@/features/gameplay/deck-pile'
import { cn } from '@/lib/utils'

interface PokerTableProps extends TableEffectsProps {
  deckRef: Ref<HTMLDivElement>
  drawPileCount: number
  children: ReactNode
}

/**
 * A racetrack table with round ends. The narrow layout shows half of a table instead, from the seat
 * of the player: the far end is round, and the near edge is straight. The shapes are in `.table-top`
 * in `src/index.css`.
 */
export function PokerTable({ deckRef, drawPileCount, children, ...effects }: PokerTableProps) {
  return (
    <div className="@container-size relative flex size-full items-center">
      {/* Only the table is cut off. The cards fly in from the hand. */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="table-top absolute top-1/2 left-1/2 -translate-1/2">
          <div className="table-oval border-t-2 border-card-edge/50 bg-table-rim [--inset:0] racetrack:border-0" />
          <div className="table-oval border-2 border-card-edge/80 bg-radial from-felt to-felt-edge [--inset:6] racetrack:border racetrack:border-card-edge/70" />
          <div className="hidden racetrack:block">
            <SeatLines />
            <div className="table-oval border border-card-edge/60 bg-background/30 [--inset:15]" />
            <ChipPile className="left-[calc(var(--unit)*9)]" />
            {/* Below the cards that are left to draw. */}
            <ChipPile className="top-[66%] right-[calc(var(--unit)*12)] -scale-x-100" />
          </div>
          <div className="table-oval overflow-hidden [--inset:6]">
            <TableEffects {...effects} />
          </div>
          <DeckPile
            ref={deckRef}
            count={drawPileCount}
            className="right-[12.5cqw] bottom-[25cqh] w-[min(9.5cqw,14cqh)] racetrack:top-[27%] racetrack:right-[calc(var(--unit)*13)] racetrack:bottom-auto racetrack:w-[7.5%]"
          />
        </div>
        {/* In the near corners of the half table, which the score leaves empty. */}
        <div className="racetrack:hidden">
          <ChipPile className="top-auto bottom-[2cqh] left-[3cqw] w-[min(22cqw,21cqh)] translate-y-0" />
          <ChipPile className="top-auto right-[3cqw] bottom-[2cqh] w-[min(22cqw,21cqh)] translate-y-0 -scale-x-100" />
        </div>
      </div>
      {/* Lower on the half table, because only its far end is round. */}
      {/* Clicks go through to the deck pile, except on what can be used. */}
      <div className="pointer-events-none relative w-full pt-[7cqh] racetrack:pt-0 [&_:is(button,[tabindex])]:pointer-events-auto">
        {children}
      </div>
    </div>
  )
}

const corners = [
  'top-0 left-0',
  'top-0 right-0 -scale-x-100',
  'bottom-0 left-0 -scale-y-100',
  'right-0 bottom-0 -scale-100',
]

/** Gold lines between the seats, from the inner track to the rim. */
function SeatLines() {
  return (
    <>
      {['top-[calc(var(--unit)*6)]', 'bottom-[calc(var(--unit)*6)]'].map((side) => (
        <div
          key={side}
          className={cn(
            'absolute inset-x-(--corner) flex h-[calc(var(--unit)*9)] justify-between *:w-px *:bg-card-edge/45',
            side,
          )}
        >
          <span />
          <span />
          <span />
          <span />
        </div>
      ))}
      {corners.map((corner) => (
        <div key={corner} className={cn('absolute size-(--corner)', corner)}>
          {/* Starts at the center of the round corner and points away from the table. */}
          <span className="absolute top-full left-full h-px w-[calc(var(--unit)*9)] origin-top-left rotate-225 bg-card-edge/45 [translate:calc((var(--corner)-var(--unit)*15)*-0.7071)_calc((var(--corner)-var(--unit)*15)*-0.7071)]" />
        </div>
      ))}
    </>
  )
}

function ChipPile({ className }: { className: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 120 120"
      className={cn('pointer-events-none absolute top-1/2 w-[10.5%] -translate-y-1/2', className)}
    >
      <Chip x={38} y={42} className="text-primary" />
      <Chip x={80} y={54} className="text-table-rim" />
      <Chip x={48} y={84} className="text-gold" />
    </svg>
  )
}

function Chip({ x, y, className }: { x: number; y: number; className: string }) {
  return (
    <g transform={`translate(${x} ${y})`} className={className}>
      <circle cy={3} r={27} className="fill-background/50" />
      <circle r={26} fill="currentColor" className="stroke-background" />
      {/* Eight edge marks: the dash and gap are each 1/16 of the circle. */}
      <circle
        r={22}
        fill="none"
        strokeWidth={7}
        pathLength={16}
        strokeDasharray="1 1"
        className="stroke-card-face"
      />
      <circle r={15} fill="none" strokeWidth={1.5} className="stroke-card-face" />
      <path d="M0 -8 L6 0 L0 8 L-6 0 Z" className="fill-card-face" />
    </g>
  )
}
