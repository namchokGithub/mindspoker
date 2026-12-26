import type { EvolutionDefinition } from '@/engine'

export type EvolutionId = 'power' | 'resonance' | 'vigil' | 'tribute'

/** The name and description are in `src/i18n`. */
export type Evolution = EvolutionDefinition & { id: EvolutionId }

export const evolutions: Evolution[] = [
  {
    id: 'power',
    trigger: 'cardScored',
    operations: [{ type: 'addChips', amount: 40 }],
    needsMatchingRank: false,
  },
  {
    id: 'resonance',
    trigger: 'cardScored',
    operations: [{ type: 'timesMultiplier', amount: 1.75 }],
    needsMatchingRank: true,
  },
  {
    id: 'vigil',
    trigger: 'cardHeld',
    operations: [{ type: 'timesMultiplier', amount: 1.3 }],
  },
  {
    id: 'tribute',
    trigger: 'cardDiscarded',
    money: 3,
  },
]

export function getEvolution(id: string): Evolution {
  const evolution = evolutions.find((item) => item.id === id)
  if (!evolution) throw new Error(`Unknown evolution: ${id}`)
  return evolution
}
