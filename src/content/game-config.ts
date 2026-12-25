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

/** The configuration of a normal run. */
export function createGameConfig(): GameConfig {
  return {
    ...createDefaultConfig(),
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
