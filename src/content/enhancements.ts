import type { Card, EnhancementDefinition } from '@/engine'

export interface Enhancement extends EnhancementDefinition {
  name: string
  description: string
}

/** The order here is part of the shop shuffle, so add new enhancements to the end. */
export const enhancements: Enhancement[] = [
  {
    id: 'bonus',
    name: 'Bonus',
    description: '+30 chips when scored.',
    operations: [{ type: 'addChips', amount: 30 }],
    retriggers: 0,
    anySuit: false,
  },
  {
    id: 'power',
    name: 'Power',
    description: '+4 multiplier when scored.',
    operations: [{ type: 'addMultiplier', amount: 4 }],
    retriggers: 0,
    anySuit: false,
  },
  {
    id: 'crystal',
    name: 'Crystal',
    description: '×1.5 multiplier when scored.',
    operations: [{ type: 'timesMultiplier', amount: 1.5 }],
    retriggers: 0,
    anySuit: false,
  },
  {
    id: 'echo',
    name: 'Echo',
    description: 'Scores 1 extra time.',
    operations: [],
    retriggers: 1,
    anySuit: false,
  },
  {
    id: 'wild',
    name: 'Wild',
    description: 'Counts as every suit.',
    operations: [],
    retriggers: 0,
    anySuit: true,
  },
]

export function getEnhancement(id: string): Enhancement {
  const enhancement = enhancements.find((item) => item.id === id)
  if (!enhancement) throw new Error(`Unknown enhancement: ${id}`)
  return enhancement
}

export function isAnySuit({ enhancementId }: Pick<Card, 'enhancementId'>): boolean {
  return enhancementId !== undefined && getEnhancement(enhancementId).anySuit
}
