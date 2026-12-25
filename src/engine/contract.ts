import { getTargetScore } from './rules'
import type { ContractDefinition, ContractStat, GameConfig, GameState } from './types'

export function getContractDefinition(config: GameConfig, id: string): ContractDefinition {
  const definition = config.contractDefinitions.find((item) => item.id === id)
  if (!definition) throw new Error(`Unknown contract definition: ${id}`)
  return definition
}

function getStat(state: GameState, stat: ContractStat): number {
  const { config, playsRemaining, discardsRemaining, sacrificesRemaining } = state
  switch (stat) {
    case 'playsUsed':
      return config.playsPerRound - playsRemaining
    case 'playsLeft':
      return playsRemaining
    case 'discardsUsed':
      return config.discardsPerRound - discardsRemaining
    case 'sacrificesUsed':
      return config.sacrificesPerRound - sacrificesRemaining
    case 'scorePercent':
      return (state.score / getTargetScore(config, state.round)) * 100
  }
}

/** Whether the condition is true now. It only decides the contract when the round is won. */
export function isConditionMet(state: GameState, { condition }: ContractDefinition): boolean {
  const value = getStat(state, condition.stat)
  return condition.comparison === 'atLeast' ? value >= condition.value : value <= condition.value
}

/** True when nothing in the rest of the round can make the condition true again. */
export function isBroken(state: GameState, definition: ContractDefinition): boolean {
  const { stat, comparison } = definition.condition
  // Plays left goes down during a round. Every other value only goes up.
  const canRecover = (stat === 'playsLeft') === (comparison === 'atMost')
  return !canRecover && !isConditionMet(state, definition)
}

/** Leaves out contracts that the run makes impossible, or completes without any effort. */
export function isOfferable(config: GameConfig, { condition }: ContractDefinition): boolean {
  const { stat, comparison, value } = condition
  if (stat === 'scorePercent') return true
  const limit = {
    playsUsed: config.playsPerRound,
    playsLeft: config.playsPerRound - 1,
    discardsUsed: config.discardsPerRound,
    sacrificesUsed: config.sacrificesPerRound,
  }[stat]
  return comparison === 'atLeast' ? value <= limit : value < limit
}
