import { createGameConfig, getDifficulty, type Difficulty } from '@/content/game-config'
import type { GameConfig } from '@/engine'

export const classIds = ['wanderer', 'gambler', 'alchemist'] as const
export type ClassId = (typeof classIds)[number]

const { contractDefinitions, roundMoney, discardsPerRound, sacrificeEvolutions } =
  createGameConfig()

/**
 * Replaces these parts of the normal configuration. The name and rule are in `src/i18n`. Each class
 * gives something and takes something, so a strong bot wins about as often with all of them.
 */
const classChanges: Record<ClassId, Partial<GameConfig>> = {
  wanderer: {},
  gambler: {
    contractChoices: 3,
    contractDefinitions: contractDefinitions.map((contract) => ({
      ...contract,
      payout: contract.payout + 5,
    })),
    roundMoney: roundMoney - 2,
  },
  alchemist: {
    // A hand that cannot be sacrificed stays that way.
    sacrificeEvolutions: Object.fromEntries(
      Object.entries(sacrificeEvolutions).map(([handType, count]) => [
        handType,
        count > 0 ? count + 1 : 0,
      ]),
    ) as GameConfig['sacrificeEvolutions'],
    discardsPerRound: discardsPerRound - 1,
  },
}

export function createClassConfig(difficulty: Difficulty, classId: ClassId): GameConfig {
  return { ...createGameConfig(difficulty), ...classChanges[classId] }
}

/** Undefined for a challenge, which has its own rules, or when the numbers of a class changed. */
export function getClass(config: GameConfig): ClassId | undefined {
  const difficulty = getDifficulty(config)
  if (!difficulty) return undefined
  return classIds.find((id) => {
    const expected = createClassConfig(difficulty, id)
    return Object.values(classChanges)
      .flatMap((changes) => Object.keys(changes) as (keyof GameConfig)[])
      .every((key) => JSON.stringify(config[key]) === JSON.stringify(expected[key]))
  })
}
