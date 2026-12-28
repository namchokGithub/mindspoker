import { animate } from 'motion/react'
import { useEffect, type RefObject } from 'react'

import type { CardEffects, PlayImpact } from '@/components/scene/card-effects-layer'
import type { Card, PokerHandType, ScoringStep } from '@/engine'
import type { ScoringStage } from '@/features/gameplay/use-score-sequence'

interface ScoringLights {
  /** The parts of a play are found inside this element by their data attributes. */
  stageRef: RefObject<HTMLElement | null>
  cardEffectsRef: RefObject<CardEffects | null>
  deck: Card[]
  stage: ScoringStage | undefined
  step: ScoringStep | undefined
  impact: PlayImpact | undefined
  hand: PokerHandType | undefined
  hasReachedTarget: boolean
}

/** Plays the light above the cards for each scoring step and for the final score. */
export function useScoringLights({
  stageRef,
  cardEffectsRef,
  deck,
  stage,
  step,
  impact,
  hand,
  hasReachedTarget,
}: ScoringLights) {
  const getPlace = (selector: string) =>
    stageRef.current?.querySelector(selector)?.getBoundingClientRect()

  useEffect(() => {
    const effects = cardEffectsRef.current
    if (!effects || (step?.type !== 'retrigger' && step?.type !== 'effect')) return
    const cardId = step.type === 'retrigger' ? step.cardId : step.card?.cardId
    const cardPlace = cardId && getPlace(`[data-zone='table'] [data-card-id='${cardId}']`)

    if (step.source.type === 'modifier') {
      const from = getPlace(`[data-modifier-id='${step.source.modifierId}']`)
      const to = cardPlace || getPlace(`[data-score='table']`)
      if (from && to) effects.cast(from, to)
    }
    const card = deck.find(({ id }) => id === cardId)
    if (step.type === 'retrigger' && cardPlace && card) effects.echo(cardPlace, card)
    // Only a new step plays a light.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])

  useEffect(() => {
    const total = getPlace(`[data-score='total']`)
    if (!total) return
    if (stage === 'landed' && hasReachedTarget) cardEffectsRef.current?.reachTarget(total)
    if (stage !== 'delivering' || !impact || !hand) return
    const from = getPlace(`[data-score='final']`)
    if (from) cardEffectsRef.current?.deliver(from, total, impact, hand)
    const table = stageRef.current?.querySelector(`[data-zone='table']`)
    if (table && impact === 'legendary')
      animate(table, { x: [0, -5, 4, -3, 2, 0], y: [0, 3, -2, 2, 0, 0] }, { duration: 0.45 })
    // Only the start of the stage plays the light.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage])
}
