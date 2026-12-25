import { modifiers } from '@/content/modifiers'
import { createDefaultConfig, type GameConfig, type LeveledHandType, type Reward } from '@/engine'

const handTypes: LeveledHandType[] = [
  'highCard',
  'pair',
  'twoPair',
  'threeOfAKind',
  'straight',
  'flush',
  'fullHouse',
  'fourOfAKind',
  'straightFlush',
]

export type Difficulty = 'easy' | 'normal'

export const difficulties: Record<Difficulty, { name: string; targetScores: number[] }> = {
  easy: { name: 'Easy', targetScores: [200, 300, 400, 550, 750, 1000] },
  normal: { name: 'Normal', targetScores: [300, 400, 500, 800, 1100, 1500] },
}

/** The configuration of a run started from the menu. */
export function createGameConfig(difficulty: Difficulty = 'easy'): GameConfig {
  return {
    ...createDefaultConfig(),
    rounds: difficulties[difficulty].targetScores.map((targetScore) => ({ targetScore })),
    modifierDefinitions: modifiers.map(({ id, ruleChanges, retriggers, effects }) => ({
      id,
      ruleChanges,
      retriggers,
      effects,
    })),
    rewardPool: [
      ...modifiers.map(({ id }): Reward => ({ type: 'modifier', definitionId: id })),
      ...handTypes.map((handType): Reward => ({ type: 'handLevel', handType })),
    ],
  }
}
