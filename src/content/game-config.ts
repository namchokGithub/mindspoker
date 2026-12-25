import { modifiers } from '@/content/modifiers'
import { createDefaultConfig, type GameConfig } from '@/engine'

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
    rewardPool: modifiers.map(({ id }) => id),
  }
}
