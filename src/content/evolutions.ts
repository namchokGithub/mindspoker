import type { EvolutionDefinition } from '@/engine'

export type EvolutionId = 'power' | 'resonance'

/** The name and description are in `src/i18n`. */
export interface Evolution extends EvolutionDefinition {
  id: EvolutionId
}

export const evolutions: Evolution[] = [
  {
    id: 'power',
    operations: [{ type: 'addChips', amount: 40 }],
    needsMatchingRank: false,
  },
  {
    id: 'resonance',
    operations: [{ type: 'timesMultiplier', amount: 1.75 }],
    needsMatchingRank: true,
  },
]

export function getEvolution(id: string): Evolution {
  const evolution = evolutions.find((item) => item.id === id)
  if (!evolution) throw new Error(`Unknown evolution: ${id}`)
  return evolution
}
