import type { ReactNode } from 'react'

interface ScoreFactorsProps {
  chips: ReactNode
  multiplier: ReactNode
}

/** Chips × multiplier, in the same two colors everywhere. */
export function ScoreFactors({ chips, multiplier }: ScoreFactorsProps) {
  return (
    <>
      <span className="text-chips">{chips}</span> ×{' '}
      <span className="text-multiplier">{multiplier}</span>
    </>
  )
}
