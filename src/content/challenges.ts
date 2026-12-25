import { createGameConfig } from '@/content/game-config'
import { createDefaultConfig, type GameConfig } from '@/engine'

export type ChallengeId = 'no-discards' | 'small-hand' | 'no-shop' | 'two-suits'

interface Challenge {
  name: string
  /** The special rule, in one short sentence. */
  rule: string
  targetScores: number[]
  /** Replaces these parts of the normal configuration. Every challenge must change something. */
  changes: Partial<GameConfig>
}

const { rules, deck, shop } = createDefaultConfig()
const twoSuits = deck.filter(({ suit }) => suit === 'spades' || suit === 'hearts')

/** The targets are tuned by simulation, so a strong bot wins about 60% to 80% of its runs. */
export const challenges: Record<ChallengeId, Challenge> = {
  'no-discards': {
    name: 'No Discards',
    rule: 'You cannot discard cards.',
    targetScores: [100, 200, 400, 700, 1200, 1800],
    changes: { discardsPerRound: 0 },
  },
  'small-hand': {
    name: 'Small Hand',
    rule: 'You hold 6 cards instead of 8.',
    targetScores: [200, 300, 500, 900, 1500, 2200],
    changes: { rules: { ...rules, handSize: 6 } },
  },
  'no-shop': {
    name: 'No Shop',
    rule: 'You earn no money, and the shop is closed.',
    targetScores: [200, 300, 500, 900, 1500, 2200],
    // The default shop sells nothing, so it never opens.
    changes: { roundMoney: 0, moneyPerPlayLeft: 0, shop },
  },
  'two-suits': {
    name: 'Two Suits',
    rule: 'Your deck has only spades and hearts.',
    targetScores: [500, 900, 1500, 2500, 4000, 6000],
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
