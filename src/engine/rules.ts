import type {
  GameConfig,
  GameRules,
  GameState,
  LeveledHandType,
  PokerHandType,
  ScoreValue,
} from './types'

/** Applies the rule changes of every modifier, from left to right. */
export function getActiveRules(state: Pick<GameState, 'config' | 'modifiers'>): GameRules {
  const rules = { ...state.config.rules }
  for (const { definitionId } of state.modifiers) {
    const definition = state.config.modifierDefinitions.find(({ id }) => id === definitionId)
    for (const change of definition?.ruleChanges ?? []) {
      switch (change.rule) {
        case 'handSize':
          rules.handSize += change.amount
          break
        case 'straightGaps':
          rules.straightGaps = change.value
          break
        case 'allPlayedCardsScore':
          rules.allPlayedCardsScore = change.value
          break
        default:
          rules[change.rule] = change.value
      }
    }
  }
  return rules
}

/** Rounds after the last one belong to endless mode, where every target is a multiple of 100. */
export function getTargetScore({ rounds, endlessGrowth }: GameConfig, round: number): number {
  let { targetScore } = rounds[Math.min(round, rounds.length) - 1]
  for (let i = rounds.length; i < round; i++) {
    targetScore = Math.ceil((targetScore * (endlessGrowth ?? 1)) / 100) * 100
  }
  return Math.min(targetScore, Number.MAX_SAFE_INTEGER)
}

/** The money for winning the current round with the plays that are left. */
export function getRoundMoney({ config, playsRemaining }: GameState): number {
  return config.roundMoney + config.moneyPerPlayLeft * playsRemaining
}

export function getLeveledHandType(handType: PokerHandType): LeveledHandType {
  return handType === 'royalStraightFlush' ? 'straightFlush' : handType
}

/** The only place that decides base values. */
export function getHandBase(
  { config, handLevels }: Pick<GameState, 'config' | 'handLevels'>,
  handType: PokerHandType,
): ScoreValue & { level: number } {
  const leveledHandType = getLeveledHandType(handType)
  const level = handLevels[leveledHandType]
  const base = config.pokerHands[handType]
  const gain = config.handLevelGains[leveledHandType]
  return {
    level,
    chips: base.chips + gain.chips * (level - 1),
    multiplier: base.multiplier + gain.multiplier * (level - 1),
  }
}
