import { enhancements } from '@/content/enhancements'
import { modifiers } from '@/content/modifiers'
import { createDefaultConfig, type GameConfig, type LeveledHandType } from '@/engine'

type RewardPoolItem = GameConfig['rewardPool'][number]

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
  easy: { name: 'Easy', targetScores: [200, 300, 500, 900, 1500, 2200] },
  normal: { name: 'Normal', targetScores: [300, 500, 800, 1300, 2000, 3000] },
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
    roundMoney: 4,
    moneyPerPlayLeft: 1,
    shop: {
      size: 3,
      cardSize: 2,
      cardPrice: 2,
      modifierPrice: 6,
      handLevelPrice: 4,
      rerollPrice: 2,
      rerollPriceIncrease: 1,
    },
    enhancementDefinitions: enhancements.map(({ id, operations, retriggers }) => ({
      id,
      operations,
      retriggers,
    })),
    cardPool: enhancements.map(({ id }) => id),
    rewardPool: [
      ...modifiers.map(({ id }): RewardPoolItem => ({ type: 'modifier', definitionId: id })),
      ...handTypes.map((handType): RewardPoolItem => ({ type: 'handLevel', handType })),
    ],
  }
}
