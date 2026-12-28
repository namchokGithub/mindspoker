import { useEffect, useState } from 'react'

import { FLIGHT_DURATION, FLIGHT_INTERVAL } from '@/components/cards/card-flight'
import { EVOLUTION_PEAK } from '@/components/scene/card-effects-layer'

/** How long each phase takes, in seconds. The cards keep their old look until `changed`. */
const phases = [
  // The last cards leave the hand a little later.
  { name: 'arriving', duration: FLIGHT_DURATION + FLIGHT_INTERVAL * 4 },
  { name: 'glowing', duration: EVOLUTION_PEAK },
  // Until the card has turned back, and a moment to see it.
  { name: 'changed', duration: 0.7 },
] as const

export type EvolutionPhase = (typeof phases)[number]['name']

/**
 * Presents the evolution of a sacrifice on the table, before the cards go back to the hand.
 * It only controls what is shown. The game state is already final.
 */
export function useEvolution(sacrificeId: number | undefined, isInstant: boolean) {
  // A sacrifice from before the page opened has been seen, so it stays at Infinity.
  const [progress, setProgress] = useState({ sacrificeId, index: Infinity })
  const index = progress.sacrificeId === sacrificeId ? progress.index : 0
  const phase = isInstant || sacrificeId === undefined ? undefined : phases[index]

  useEffect(() => {
    if (!phase) return
    const timer = setTimeout(
      () => setProgress({ sacrificeId, index: index + 1 }),
      phase.duration * 1000,
    )
    return () => clearTimeout(timer)
  }, [sacrificeId, index, phase])

  return {
    /** Undefined when the evolution is over. */
    phase: phase?.name,
    skip: () => {
      if (phase) setProgress({ sacrificeId, index: Infinity })
    },
  }
}
