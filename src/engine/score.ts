import { getRetriggerSources, runEffects, type EffectContext } from './effects'
import { evaluateHand } from './evaluate-hand'
import { getActiveRules, getHandBase } from './rules'
import type { GameEvent, GameState, ScoreOutcome, ScoreValue, ScoringStep } from './types'

type StepDetails = ScoringStep extends infer Step
  ? Step extends ScoringStep
    ? Omit<Step, 'before' | 'after'>
    : never
  : never

/** Used by both play and preview, so their scores always match. Expects valid card IDs. */
export function scoreHand(state: GameState, cardIds: string[]): ScoreOutcome {
  const { config } = state
  const cardsById = new Map(state.deck.map((card) => [card.id, card]))
  const cards = cardIds.map((id) => cardsById.get(id)!)
  const { handType, scoringCardIds } = evaluateHand(cards, getActiveRules(state))

  const steps: ScoringStep[] = []
  const events: GameEvent[] = []
  let modifiers = state.modifiers
  let value: ScoreValue = { chips: 0, multiplier: 0 }

  const addStep = (details: StepDetails, chips: number, multiplier: number) => {
    const after = {
      chips: Math.min(chips, Number.MAX_VALUE),
      multiplier: Math.min(multiplier, Number.MAX_VALUE),
    }
    steps.push({ ...details, before: value, after } as ScoringStep)
    value = after
  }

  const runScoringEffects = (
    trigger: 'cardScored' | 'handScored',
    context: EffectContext,
    card?: { cardId: string; pass: number },
  ) => {
    modifiers = runEffects(modifiers, config, trigger, context, (operation, source) => {
      const { chips, multiplier } = value
      switch (operation.type) {
        case 'addCounter':
          events.push({ type: 'EFFECT_TRIGGERED', source, trigger, outcome: operation })
          break
        case 'addChips':
        case 'addMultiplier':
        case 'timesMultiplier': {
          const { type, amount } = operation
          addStep(
            { type: 'effect', source, ...(card && { card }), operation: type, amount },
            type === 'addChips' ? chips + amount : chips,
            type === 'addMultiplier'
              ? multiplier + amount
              : type === 'timesMultiplier'
                ? multiplier * amount
                : multiplier,
          )
        }
      }
    })
  }

  const base = getHandBase(state, handType)
  addStep({ type: 'base' }, base.chips, base.multiplier)

  for (const cardId of scoringCardIds) {
    const card = cardsById.get(cardId)!
    const context = { card, handType }
    const retriggers = getRetriggerSources(modifiers, config, context)

    for (let pass = 1; pass <= retriggers.length + 1; pass++) {
      if (pass > 1) {
        const source = retriggers[pass - 2]
        addStep({ type: 'retrigger', cardId, pass, source }, value.chips, value.multiplier)
      }
      const chips = value.chips + config.rankChips[card.rank]
      addStep({ type: 'card', cardId, pass }, chips, value.multiplier)
      runScoringEffects('cardScored', context, { cardId, pass })
    }
  }

  runScoringEffects('handScored', { handType, cardCount: cardIds.length })

  return {
    result: {
      handType,
      handLevel: base.level,
      scoringCardIds,
      steps,
      totalChips: value.chips,
      multiplier: value.multiplier,
      finalScore: Math.min(Math.floor(value.chips * value.multiplier), Number.MAX_SAFE_INTEGER),
    },
    modifiers,
    events,
  }
}
