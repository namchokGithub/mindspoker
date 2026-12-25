import type { Card, EnhancementDefinition } from '@/engine'

export type EnhancementId = 'bonus' | 'power' | 'crystal' | 'echo' | 'wild'

/** The name and description are in `src/i18n`. */
export interface Enhancement extends EnhancementDefinition {
  id: EnhancementId
}

/** The order here is part of the shop shuffle, so add new enhancements to the end. */
export const enhancements: Enhancement[] = [
  {
    id: 'bonus',
    operations: [{ type: 'addChips', amount: 30 }],
    retriggers: 0,
    anySuit: false,
  },
  {
    id: 'power',
    operations: [{ type: 'addMultiplier', amount: 4 }],
    retriggers: 0,
    anySuit: false,
  },
  {
    id: 'crystal',
    operations: [{ type: 'timesMultiplier', amount: 1.5 }],
    retriggers: 0,
    anySuit: false,
  },
  {
    id: 'echo',
    operations: [],
    retriggers: 1,
    anySuit: false,
  },
  {
    id: 'wild',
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
