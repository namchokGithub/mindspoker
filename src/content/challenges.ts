import { evolutions } from '@/content/evolutions'
import { createGameConfig } from '@/content/game-config'
import { createDefaultConfig, type GameConfig } from '@/engine'

export type ChallengeId = 'no-discards' | 'small-hand' | 'no-shop' | 'two-suits'

/** The name and rule are in `src/i18n`. */
interface Challenge {
  targetScores: number[]
  /** Replaces these parts of the normal configuration. Every challenge must change something. */
  changes: Partial<GameConfig>
}

const { rules, deck, shop } = createDefaultConfig()
const twoSuits = deck.filter(({ suit }) => suit === 'spades' || suit === 'hearts')

/** Leaves out money for discards, which has no use without a shop or without discards. */
const evolutionsWithoutMoney = evolutions.filter(({ trigger }) => trigger !== 'cardDiscarded')

/** The targets are tuned by simulation, so a strong bot wins about 60% to 75% of its runs. */
export const challenges: Record<ChallengeId, Challenge> = {
  'no-discards': {
    targetScores: [100, 200, 450, 750, 1300, 2000],
    changes: { discardsPerRound: 0, evolutionDefinitions: evolutionsWithoutMoney },
  },
  'small-hand': {
    targetScores: [200, 350, 550, 1000, 1650, 2400],
    changes: { rules: { ...rules, handSize: 6 } },
  },
  'no-shop': {
    targetScores: [250, 400, 650, 1150, 1950, 2850],
    // The default shop sells nothing, so it never opens.
    changes: {
      roundMoney: 0,
      moneyPerPlayLeft: 0,
      contractChoices: 0,
      evolutionDefinitions: evolutionsWithoutMoney,
      shop,
    },
  },
  'two-suits': {
    targetScores: [550, 1000, 1650, 2750, 4400, 6600],
    changes: { deck: [...twoSuits, ...twoSuits] },
  },
}

export const challengeIds = Object.keys(challenges) as ChallengeId[]

/** A challenge ends after its last round, without endless mode. */
export function createChallengeConfig(id: ChallengeId): GameConfig {
  const { targetScores, changes } = challenges[id]
  return {
    ...createGameConfig(),
    rounds: targetScores.map((targetScore) => ({ targetScore })),
    endlessGrowth: null,
    opponentDefinitions: [],
    ...changes,
  }
}

/** Undefined when the run is not a challenge. */
export function getChallenge(config: GameConfig): ChallengeId | undefined {
  if (config.endlessGrowth !== null) return undefined
  return challengeIds.find((id) => {
    const { changes } = challenges[id]
    return (Object.keys(changes) as (keyof GameConfig)[]).every(
      (key) => JSON.stringify(config[key]) === JSON.stringify(changes[key]),
    )
  })
}
