import { getModifier } from '@/content/modifiers'
import type { ModifierInstance, ScoringResult } from '@/engine'

interface Contribution {
  modifierId: string
  text: string
}

/** Summarizes what each modifier did, using only the steps reported by the engine. */
export function getContributions(
  result: ScoringResult,
  modifiers: ModifierInstance[],
): Contribution[] {
  return modifiers.flatMap(({ id, definitionId }) => {
    let chips = 0
    let multiplier = 0
    let factor = 1
    let repeats = 0
    for (const step of result.steps) {
      if (step.type !== 'effect' && step.type !== 'retrigger') continue
      if (step.source.modifierId !== id) continue
      if (step.type === 'retrigger') repeats++
      else if (step.operation === 'addChips') chips += step.amount
      else if (step.operation === 'addMultiplier') multiplier += step.amount
      else factor *= step.amount
    }

    const parts = [
      chips > 0 && `+${chips} chips`,
      multiplier > 0 && `+${multiplier} multiplier`,
      factor !== 1 && `×${factor} multiplier`,
      repeats > 0 && `${repeats} extra ${repeats === 1 ? 'trigger' : 'triggers'}`,
    ].filter(Boolean)
    if (parts.length === 0) return []
    return [{ modifierId: id, text: `${getModifier(definitionId).name}: ${parts.join(', ')}` }]
  })
}
