import type { ReactNode } from 'react'

import { TableEffects, type TableBurst } from '@/components/scene/table-effects-layer'
import { cn } from '@/lib/utils'

interface PokerTableProps {
  burst: TableBurst | null
  children: ReactNode
}

/**
 * An ellipse with one shape at every size. Wide screens show all of it. Narrow screens work like a
 * camera that is closer: the table covers the zone, and the edge cuts off its rim and chips.
 */
export function PokerTable({ burst, children }: PokerTableProps) {
  return (
    <div className="@container-size relative flex size-full items-center overflow-hidden">
      {/* The smallest height keeps the cards inside the ellipse. */}
      <div className="absolute top-1/2 left-1/2 aspect-[2.1] h-[max(100cqh,13rem)] -translate-1/2 rounded-[50%] border border-card-edge/50 bg-table-rim p-[max(0.5rem,2.5cqh)] wide:h-[max(min(100cqh,100cqw/2.1),15rem)]">
        <div className="relative size-full overflow-hidden rounded-[50%] border border-card-edge/70 bg-radial from-felt to-felt-edge">
          <div className="absolute inset-[3%] rounded-[50%] border border-card-edge/30" />
          <ChipPile className="left-[5%]" />
          <ChipPile className="right-[5%] -scale-x-100" />
          <div className="absolute inset-0">
            <TableEffects burst={burst} />
          </div>
        </div>
      </div>
      <div className="relative w-full">{children}</div>
    </div>
  )
}

function ChipPile({ className }: { className: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 120 120"
      className={cn('pointer-events-none absolute top-1/2 w-[13%] -translate-y-1/2', className)}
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
