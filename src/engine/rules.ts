import type { GameRules, GameState, PokerHandType, ScoreValue } from './types'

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

/** The only place that decides base values, so hand levels can be added here later. */
export function getHandBase(state: GameState, handType: PokerHandType): ScoreValue {
  return { ...state.config.pokerHands[handType] }
}
