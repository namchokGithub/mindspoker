import { contracts } from '@/content/contracts'
import { enhancements } from '@/content/enhancements'
import { evolutions } from '@/content/evolutions'
import { modifiers } from '@/content/modifiers'
import { opponents, roundOpponents } from '@/content/opponents'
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

export type Difficulty = 'easy' | 'normal' | 'hard'

/** An opponent can raise the targets of rounds 3 and 6 during the round. */
export const difficulties: Record<Difficulty, { targetScores: number[] }> = {
  easy: { targetScores: [200, 300, 450, 900, 1500, 2000] },
  normal: { targetScores: [350, 600, 850, 1550, 2400, 3300] },
  // Tuned by simulation, so a strong bot with three relics wins about 75% of its runs.
  hard: { targetScores: [450, 850, 1350, 2700, 4500, 6100] },
}

/** Undefined for a challenge, or when the targets do not match any difficulty. */
export function getDifficulty({ rounds, endlessGrowth }: GameConfig): Difficulty | undefined {
  // A challenge can use the same targets, but it never has endless mode.
  if (endlessGrowth === null) return undefined
  return (Object.keys(difficulties) as Difficulty[]).find((id) => {
    const { targetScores } = difficulties[id]
    return (
      targetScores.length === rounds.length &&
      targetScores.every((targetScore, index) => targetScore === rounds[index].targetScore)
    )
  })
}

/** The configuration of a run started from the menu. */
export function createGameConfig(difficulty: Difficulty = 'easy'): GameConfig {
  return {
    ...createDefaultConfig(),
    rounds: difficulties[difficulty].targetScores.map((targetScore, index) => ({
      targetScore,
      opponentIds: roundOpponents[index + 1],
    })),
    endlessGrowth: 1.5,
    opponentDefinitions: opponents,
    endlessOpponentInterval: 3,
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
      removalPrice: 2,
      removalPriceIncrease: 1,
      minDeckSize: 40,
    },
    enhancementDefinitions: enhancements.map(({ id, operations, retriggers, anySuit }) => ({
      id,
      operations,
      retriggers,
      anySuit,
    })),
    sacrificesPerRound: 1,
    contractDefinitions: contracts.map(({ id, stake, payout, condition }) => ({
      id,
      stake,
      payout,
      condition,
    })),
    contractChoices: 2,
    evolutionDefinitions: evolutions,
    cardPool: enhancements.map(({ id }) => id),
    rewardPool: [
      ...modifiers.map(({ id }): RewardPoolItem => ({ type: 'modifier', definitionId: id })),
      ...handTypes.map((handType): RewardPoolItem => ({ type: 'handLevel', handType })),
    ],
  }
}
