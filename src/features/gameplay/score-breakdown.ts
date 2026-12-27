import { enhancements } from '@/content/enhancements'
import { evolutions } from '@/content/evolutions'
import type { Card, EffectSource, GameState, ScoringResult, ScoringStep } from '@/engine'
import type { Messages } from '@/i18n/en'
import { getModifierName } from '@/features/gameplay/modifier-text'

export interface Contribution {
  id: string
  text: string
}

function describe(steps: ScoringStep[], t: Messages): string {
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
    chips > 0 && t.effects.addChips(chips),
    multiplier > 0 && t.effects.addMultiplier(multiplier),
    factor !== 1 && t.effects.timesMultiplier(Number(factor.toFixed(2))),
    repeats > 0 && t.effects.extraTriggers(repeats),
  ]
    .filter(Boolean)
    .join(', ')
}

/**
 * Summarizes what each kind of special or evolved card and each modifier did, using only the steps reported
 * by the engine.
 */
export function getContributions(
  { steps }: ScoringResult,
  { deck, modifiers }: GameState,
  t: Messages,
): Contribution[] {
  const getSteps = (isSource: (source: EffectSource) => boolean) =>
    steps.filter((step) => 'source' in step && isSource(step.source))
  const describeCards = (isIncluded: (card: Card) => boolean) => {
    const cardIds = deck.filter(isIncluded).map(({ id }) => id)
    return describe(
      getSteps((source) => source.type === 'card' && cardIds.includes(source.cardId)),
      t,
    )
  }

  return [
    ...enhancements.map(({ id }) => ({
      id: `enhancement-${id}`,
      name: t.enhancementNames[id],
      text: describeCards((card) => card.enhancementId === id),
    })),
    ...evolutions.map(({ id }) => ({
      id: `evolution-${id}`,
      name: t.evolutionNames[id],
      text: describeCards((card) => card.evolutionId === id),
    })),
    ...modifiers.map(({ id, definitionId }) => {
      const text = describe(
        getSteps((source) => source.type === 'modifier' && source.modifierId === id),
        t,
      )
      return { id, name: getModifierName(definitionId, t), text }
    }),
  ].flatMap(({ id, name, text }) => (text ? [{ id, text: `${name}: ${text}` }] : []))
}
