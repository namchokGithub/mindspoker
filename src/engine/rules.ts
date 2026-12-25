import type { GameRules, GameState, LeveledHandType, PokerHandType, ScoreValue } from './types'

/** Applies the rule changes of every modifier, from left to right. */
export function getActiveRules(state: GameState): GameRules {
  const rules = { ...state.config.rules }
  for (const { definitionId } of state.modifiers) {
    const definition = state.config.modifierDefinitions.find(({ id }) => id === definitionId)
    for (const change of definition?.ruleChanges ?? []) {
      switch (change.rule) {
        case 'handSize':
          rules.handSize += change.amount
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

/** The money for winning the current round with the plays that are left. */
export function getRoundMoney({ config, playsRemaining }: GameState): number {
  return config.roundMoney + config.moneyPerPlayLeft * playsRemaining
}

function getLeveledHandType(handType: PokerHandType): LeveledHandType {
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
