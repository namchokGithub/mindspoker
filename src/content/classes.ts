import { createGameConfig, getDifficulty, type Difficulty } from '@/content/game-config'
import { applyRelics, getRelics } from '@/content/relics'
import type { GameConfig } from '@/engine'

/** The last three are unlocked by quests. */
export const classIds = [
  'wanderer',
  'gambler',
  'alchemist',
  'strategist',
  'merchant',
  'trickster',
] as const
export type ClassId = (typeof classIds)[number]

const {
  contractDefinitions,
  roundMoney,
  playsPerRound,
  discardsPerRound,
  sacrificeEvolutions,
  rules,
  modifierDefinitions,
  rewardPool,
} = createGameConfig()

/** Modifiers that only make flushes or straights shorter. */
const shortHandModifierIds = modifierDefinitions
  .filter(({ ruleChanges }) =>
    ruleChanges.some(({ rule }) => rule === 'flushSize' || rule === 'straightSize'),
  )
  .map(({ id }) => id)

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
  strategist: {
    rules: { ...rules, handSize: rules.handSize + 1 },
    discardsPerRound: discardsPerRound + 1,
    playsPerRound: playsPerRound - 1,
  },
  merchant: {
    roundMoney: roundMoney + 6,
    rewardChoices: 0,
  },
  trickster: {
    rules: { ...rules, flushSize: 4, straightSize: 4, handSize: rules.handSize - 1 },
    // These modifiers would do nothing.
    rewardPool: rewardPool.filter(
      (reward) => reward.type !== 'modifier' || !shortHandModifierIds.includes(reward.definitionId),
    ),
  },
}

export function createClassConfig(difficulty: Difficulty, classId: ClassId): GameConfig {
  return { ...createGameConfig(difficulty), ...classChanges[classId] }
}

/** Undefined for a challenge, which has its own rules, or when the numbers of a class changed. */
export function getClass(config: GameConfig): ClassId | undefined {
  const difficulty = getDifficulty(config)
  if (!difficulty) return undefined
  // Relics can change the same parts, so they are applied before comparing.
  const relicIds = getRelics(config)
  return classIds.find((id) => {
    const expected = applyRelics(createClassConfig(difficulty, id), relicIds)
    return Object.values(classChanges)
      .flatMap((changes) => Object.keys(changes) as (keyof GameConfig)[])
      .every((key) => JSON.stringify(config[key]) === JSON.stringify(expected[key]))
  })
}
