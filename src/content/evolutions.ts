import type { EvolutionDefinition } from '@/engine'

export type EvolutionId = 'power' | 'resonance'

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
