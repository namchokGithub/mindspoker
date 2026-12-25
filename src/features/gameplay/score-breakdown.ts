import { enhancements } from '@/content/enhancements'
import { getModifier } from '@/content/modifiers'
import type { EffectSource, GameState, ScoringResult, ScoringStep } from '@/engine'

interface Contribution {
  id: string
  text: string
}

function describe(steps: ScoringStep[]): string {
  let chips = 0
  let multiplier = 0
  let factor = 1
  let repeats = 0
  for (const step of steps) {
    if (step.type === 'retrigger') repeats++
    else if (step.type !== 'effect') continue
    else if (step.operation === 'addChips') chips += step.amount
    else if (step.operation === 'addMultiplier') multiplier += step.amount
    else factor *= step.amount
  }
  return [
    chips > 0 && `+${chips} chips`,
    multiplier > 0 && `+${multiplier} multiplier`,
    factor !== 1 && `×${Number(factor.toFixed(2))} multiplier`,
    repeats > 0 && `${repeats} extra ${repeats === 1 ? 'trigger' : 'triggers'}`,
  ]
    .filter(Boolean)
    .join(', ')
}

/**
 * Summarizes what each kind of special card and each modifier did, using only the steps reported
 * by the engine.
 */
export function getContributions(
  { steps }: ScoringResult,
  { deck, modifiers }: GameState,
): Contribution[] {
  const getSteps = (isSource: (source: EffectSource) => boolean) =>
    steps.filter((step) => 'source' in step && isSource(step.source))

  return [
    ...enhancements.map(({ id, name }) => {
      const cardIds = deck.filter((card) => card.enhancementId === id).map((card) => card.id)
      const text = describe(
        getSteps((source) => source.type === 'card' && cardIds.includes(source.cardId)),
      )
      return { id, name, text }
    }),
    ...modifiers.map(({ id, definitionId }) => {
      const text = describe(
        getSteps((source) => source.type === 'modifier' && source.modifierId === id),
      )
      return { id, name: getModifier(definitionId).name, text }
    }),
  ].flatMap(({ id, name, text }) => (text ? [{ id, text: `${name}: ${text}` }] : []))
}
