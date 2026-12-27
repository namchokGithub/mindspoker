import { useId, type ReactNode } from 'react'

import { TableEffects, type TableBurst } from '@/components/scene/table-effects-layer'
import { cn } from '@/lib/utils'

interface PokerTableProps {
  burst: TableBurst | null
  children: ReactNode
}

/**
 * A racetrack table, with straight sides and round ends. Its zone decides between a long and a
 * short shape, so the round ends are always in view. Only their rim may be cut off.
 */
export function PokerTable({ burst, children }: PokerTableProps) {
  return (
    <div className="@container-size relative flex size-full items-center overflow-hidden">
      {/* The smallest height keeps the cards inside the table. */}
      <div className="absolute top-1/2 left-1/2 aspect-[1.4] h-[min(100cqh,108cqw/1.4)] -translate-1/2 long-table:aspect-[2.1] long-table:h-[max(min(100cqh,100cqw/2.1),10.5rem)]">
        <TableTop length={1400} className="long-table:hidden" />
        <TableTop length={2100} className="hidden long-table:block" />
        <ChipPile className="left-[9%]" />
        <ChipPile className="right-[9%] -scale-x-100" />
        {/* The same area as the felt. */}
        <div className="absolute inset-x-[4.29%] inset-y-[6%] overflow-hidden rounded-full long-table:inset-x-[2.86%]">
          <TableEffects burst={burst} />
        </div>
      </div>
      <div className="relative w-full">{children}</div>
    </div>
  )
}

/** Lines between the seats, from the inner track to the rim. */
function getSeatLines(length: number): string {
  // The straight sides are between the centers of the round ends.
  const sideLength = length - 1000
  const count = Math.round(sideLength / 367)
  const sides = Array.from({ length: count + 1 }, (_, index) => {
    const x = 500 + (sideLength * index) / count
    return `M${x} 60V150M${x} 850V940`
  })
  // At 45 degrees on the round ends.
  const ends = [253, 747].flatMap((y) => {
    const outerY = y < 500 ? 189 : 811
    return [`M253 ${y}L189 ${outerY}`, `M${length - 253} ${y}L${length - 189} ${outerY}`]
  })
  return [...sides, ...ends].join('')
}

interface TableTopProps {
  /** For a table that is 1000 wide. */
  length: number
  className: string
}

/** The padded rim, the felt, and its printed lines. */
function TableTop({ length, className }: TableTopProps) {
  const id = useId()
  const oval = (inset: number) => ({
    x: inset,
    y: inset,
    width: length - inset * 2,
    height: 1000 - inset * 2,
    rx: 500 - inset,
  })

  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${length} 1000`}
      className={cn('absolute inset-0 size-full', className)}
    >
      <defs>
        <radialGradient id={`${id}-felt`}>
          <stop stopColor="var(--felt)" />
          <stop offset="1" stopColor="var(--felt-edge)" />
        </radialGradient>
        {/* Light from above on the round edge of the rim. */}
        <linearGradient id={`${id}-shine`} x2="0" y2="1">
          <stop stopColor="var(--foreground)" stopOpacity="0.35" />
          <stop offset="0.5" stopColor="var(--foreground)" stopOpacity="0.06" />
          <stop offset="1" stopColor="var(--foreground)" stopOpacity="0.14" />
        </linearGradient>
      </defs>
      <rect {...oval(0)} className="fill-table-rim" />
      <rect {...oval(22)} fill="none" stroke={`url(#${id}-shine)`} strokeWidth="14" />
      <rect
        {...oval(60)}
        fill={`url(#${id}-felt)`}
        className="stroke-card-edge/70"
        strokeWidth="4"
      />
      <path d={getSeatLines(length)} className="stroke-card-edge/45" strokeWidth="3" />
      <rect {...oval(150)} className="fill-background/30 stroke-card-edge/60" strokeWidth="4" />
    </svg>
  )
}

/** Only on the long table, because the short one needs the room for the score. */
function ChipPile({ className }: { className: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 120 120"
      className={cn(
        'pointer-events-none absolute top-1/2 hidden w-[11%] -translate-y-1/2 long-table:block',
        className,
      )}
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
