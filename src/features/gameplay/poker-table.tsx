import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

/**
 * The table fills the free space up to a limit, so tall screens do not get an empty panel.
 * The rim and lines are CSS because a stretched SVG would distort them.
 */
interface PokerTableProps {
  /** Reserves space for a score, so selecting cards does not move the hand. */
  isPlaying: boolean
  children: ReactNode
}

export function PokerTable({ isPlaying, children }: PokerTableProps) {
  return (
    <div
      className={cn(
        'relative flex w-full sm:max-h-152 sm:flex-1 rounded-[3.5rem] border border-card-edge/50 bg-table-rim p-2 shadow-xl sm:rounded-full sm:p-4',
        isPlaying ? 'min-h-48 sm:min-h-60 [@media(min-height:740px)]:min-h-60' : 'min-h-40',
      )}
    >
      <div className="relative flex w-full flex-col items-center justify-center rounded-[3rem] border border-card-edge/70 bg-radial from-felt to-felt-edge px-3 py-4 sm:rounded-full sm:px-16">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-2 rounded-[2.5rem] border border-card-edge/30 sm:inset-4 sm:rounded-full"
        />
        <ChipPile className="left-[7%]" />
        <ChipPile className="right-[7%] -scale-x-100" />
        <div className="relative flex w-full flex-col items-center gap-1">{children}</div>
      </div>
    </div>
  )
}

/** Decoration for wide screens only. */
function ChipPile({ className }: { className: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 120 120"
      className={cn(
        'pointer-events-none absolute top-1/2 hidden w-20 -translate-y-1/2 md:block tall:w-28',
        className,
      )}
    >
      <Chip x={38} y={42} className="text-secondary" />
      <Chip x={80} y={54} className="text-table-rim" />
      <Chip x={48} y={84} className="text-primary" />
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
