import { suitPaths } from '@/components/scene/suit-paths'
import type { Suit } from '@/engine'

interface SuitMarkProps {
  suit: Suit
  /** The middle of the suit. */
  x: number
  y: number
  size: number
  fill?: string
}

/** A suit inside a drawing. */
export function SuitMark({ suit, x, y, size, fill = 'currentColor' }: SuitMarkProps) {
  return (
    <path
      d={suitPaths[suit]}
      fill={fill}
      transform={`translate(${x - size / 2} ${y - size / 2}) scale(${size / 24})`}
    />
  )
}
