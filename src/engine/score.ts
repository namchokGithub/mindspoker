import { getEvolution, hasSuit } from './card'
import { getRetriggerSources, runEffects, type EffectContext } from './effects'
import { evaluateHand } from './evaluate-hand'
import { getActiveRules, getHandBase, getLeveledHandType } from './rules'
import type {
  Card,
  EffectSource,
  GameEvent,
  GameState,
  SacrificePreview,
  ScoreOutcome,
  ScoreValue,
  ScoringOperationType,
  ScoringStep,
} from './types'

type StepDetails = ScoringStep extends infer Step
  ? Step extends ScoringStep
    ? Omit<Step, 'before' | 'after'>
    : never
  : never

function evaluateCards(state: GameState, cards: Card[]) {
  return evaluateHand(cards, getActiveRules(state), (card, suit) =>
    hasSuit(card, suit, state.config),
  )
}

/** Expects valid card IDs. */
export function evaluateSacrifice(state: GameState, cardIds: string[]): SacrificePreview {
  const cards = cardIds.map((id) => state.deck.find((card) => card.id === id)!)
  const { handType, scoringCardIds } = evaluateCards(state, cards)
  const eligibleCardIds = cards
    .filter(({ enhancementId, evolutionId }) => !enhancementId && !evolutionId)
    .map(({ id }) => id)
    .filter((id) => scoringCardIds.includes(id))
  const evolveCount = Math.min(state.config.sacrificeEvolutions[handType], eligibleCardIds.length)
  return { handType, eligibleCardIds, evolveCount }
}

/** Used by both play and preview, so their scores always match. Expects valid card IDs. */
export function scoreHand(state: GameState, cardIds: string[]): ScoreOutcome {
  const { config } = state
  const cardsById = new Map(state.deck.map((card) => [card.id, card]))
  const cards = cardIds.map((id) => cardsById.get(id)!)
  const { handType, scoringCardIds } = evaluateCards(state, cards)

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

  const applyOperation = (
    operation: ScoringOperationType,
    amount: number,
    source: EffectSource,
    card?: { cardId: string; pass: number },
  ) => {
    let { chips, multiplier } = value
    if (operation === 'addChips') chips += amount
    if (operation === 'addMultiplier') multiplier += amount
    if (operation === 'timesMultiplier') multiplier *= amount
    addStep({ type: 'effect', source, ...(card && { card }), operation, amount }, chips, multiplier)
  }

  const runScoringEffects = (
    trigger: 'cardScored' | 'handScored',
    context: EffectContext,
    card?: { cardId: string; pass: number },
  ) => {
    modifiers = runEffects(modifiers, config, trigger, context, (operation, source) => {
      switch (operation.type) {
        case 'addCounter':
          events.push({ type: 'EFFECT_TRIGGERED', source, trigger, outcome: operation })
          break
        case 'addChips':
        case 'addMultiplier':
        case 'timesMultiplier':
          applyOperation(operation.type, operation.amount, source, card)
      }
    })
  }

  const base = getHandBase(state, handType)
  addStep({ type: 'base' }, base.chips, base.multiplier)

  for (const cardId of scoringCardIds) {
    const card = cardsById.get(cardId)!
    const context = { card, handType }
    const enhancement = config.enhancementDefinitions.find(({ id }) => id === card.enhancementId)
    const evolution = getEvolution(card, config)
    const hasMatchingRank = scoringCardIds.some(
      (id) => id !== cardId && cardsById.get(id)!.rank === card.rank,
    )
    const evolutionOperations =
      evolution?.trigger === 'cardScored' && (hasMatchingRank || !evolution.needsMatchingRank)
        ? evolution.operations
        : []
    const cardOperations = [...(enhancement?.operations ?? []), ...evolutionOperations]
    const cardSource: EffectSource = { type: 'card', cardId }
    const retriggers = [
      ...Array.from({ length: enhancement?.retriggers ?? 0 }, () => cardSource),
      ...getRetriggerSources(modifiers, config, context),
    ]

    for (let pass = 1; pass <= retriggers.length + 1; pass++) {
      if (pass > 1) {
        const source = retriggers[pass - 2]
        addStep({ type: 'retrigger', cardId, pass, source }, value.chips, value.multiplier)
      }
      const chips = value.chips + config.rankChips[card.rank]
      addStep({ type: 'card', cardId, pass }, chips, value.multiplier)
      for (const { type, amount } of cardOperations) {
        applyOperation(type, amount, cardSource, { cardId, pass })
      }
      runScoringEffects('cardScored', context, { cardId, pass })
    }
  }

  for (const cardId of state.hand) {
    if (cardIds.includes(cardId)) continue
    const evolution = getEvolution(cardsById.get(cardId)!, config)
    if (evolution?.trigger !== 'cardHeld') continue
    for (const { type, amount } of evolution.operations) {
      applyOperation(type, amount, { type: 'card', cardId })
    }
  }

  const { lastHandType } = state
  runScoringEffects('handScored', {
    handType,
    cardCount: cardIds.length,
    isRepeatedHand:
      lastHandType !== null && getLeveledHandType(lastHandType) === getLeveledHandType(handType),
  })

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
