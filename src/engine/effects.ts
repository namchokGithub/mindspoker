import { hasSuit } from './card'
import type {
  Amount,
  Card,
  Condition,
  EffectSource,
  EffectTrigger,
  GameConfig,
  ModifierDefinition,
  ModifierInstance,
  Operation,
  PokerHandType,
} from './types'

export interface EffectContext {
  card?: Omit<Card, 'id'>
  handType?: PokerHandType
  cardCount?: number
  isRepeatedHand?: boolean
}

/** An operation with its final values. Counters are already updated. */
export type ResolvedOperation =
  | { type: 'addChips' | 'addMultiplier' | 'timesMultiplier'; amount: number }
  | { type: 'drawCards'; count: number }
  | { type: 'addCounter'; counter: string; value: number }

export function matches(
  conditions: Condition[],
  { card, handType, cardCount, isRepeatedHand }: EffectContext,
  config: GameConfig,
): boolean {
  return conditions.every((condition) => {
    switch (condition.type) {
      case 'cardSuit':
        return card !== undefined && condition.suits.some((suit) => hasSuit(card, suit, config))
      case 'cardRank':
        return card !== undefined && condition.ranks.includes(card.rank)
      case 'handType':
        return handType !== undefined && condition.handTypes.includes(handType)
      case 'cardCount':
        return cardCount !== undefined && cardCount >= condition.min
      case 'repeatedHand':
        return isRepeatedHand === true
    }
  })
}

function getDefinition(config: GameConfig, modifier: ModifierInstance): ModifierDefinition {
  const definition = config.modifierDefinitions.find(({ id }) => id === modifier.definitionId)
  if (!definition) throw new Error(`Unknown modifier definition: ${modifier.definitionId}`)
  return definition
}

function resolveAmount(amount: Amount, counters: Record<string, number>): number {
  return typeof amount === 'number' ? amount : (counters[amount.counter] ?? 0) * amount.times
}

function resolveOperation(
  operation: Operation,
  counters: Record<string, number>,
): ResolvedOperation {
  switch (operation.type) {
    case 'drawCards':
      return operation
    case 'addCounter': {
      const value = (counters[operation.counter] ?? 0) + operation.amount
      return { type: 'addCounter', counter: operation.counter, value }
    }
    default:
      return { type: operation.type, amount: resolveAmount(operation.amount, counters) }
  }
}

/** Returns one source for each extra time the card must be scored. */
export function getRetriggerSources(
  modifiers: ModifierInstance[],
  config: GameConfig,
  context: EffectContext,
): EffectSource[] {
  return modifiers.flatMap((modifier) =>
    getDefinition(config, modifier)
      .retriggers.filter(({ conditions }) => matches(conditions, context, config))
      .flatMap(({ count }) =>
        Array.from(
          { length: count },
          () => ({ type: 'modifier', modifierId: modifier.id }) as const,
        ),
      ),
  )
}

/**
 * Runs every matching effect from left to right and reports each operation.
 * Returns the modifiers with updated counters. The caller applies all other results.
 */
export function runEffects(
  modifiers: ModifierInstance[],
  config: GameConfig,
  trigger: EffectTrigger,
  context: EffectContext,
  onOperation: (operation: ResolvedOperation, source: EffectSource) => void,
): ModifierInstance[] {
  return modifiers.map((modifier) => {
    const source: EffectSource = { type: 'modifier', modifierId: modifier.id }
    let counters = modifier.counters
    for (const effect of getDefinition(config, modifier).effects) {
      if (effect.trigger !== trigger || !matches(effect.conditions, context, config)) continue
      for (const operation of effect.operations) {
        const resolved = resolveOperation(operation, counters)
        if (resolved.type === 'addCounter') {
          counters = { ...counters, [resolved.counter]: resolved.value }
        }
        onOperation(resolved, source)
      }
    }
    return { ...modifier, counters }
  })
}
