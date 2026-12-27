import { useEffect, type RefObject } from 'react'

import type { CardEffects } from '@/components/scene/card-effects-layer'
import type { Card, ScoringStep } from '@/engine'
import type { ScoringStage } from '@/features/gameplay/use-score-sequence'

interface ScoringLights {
  /** The parts of a play are found inside this element by their data attributes. */
  stageRef: RefObject<HTMLElement | null>
  cardEffectsRef: RefObject<CardEffects | null>
  deck: Card[]
  stage: ScoringStage | undefined
  step: ScoringStep | undefined
}

/** Plays the light above the cards for each scoring step and for the final score. */
export function useScoringLights({ stageRef, cardEffectsRef, deck, stage, step }: ScoringLights) {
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
    if (stage !== 'delivering') return
    const from = getPlace(`[data-score='final']`)
    const to = getPlace(`[data-score='total']`)
    if (from && to) cardEffectsRef.current?.deliver(from, to)
    // Only the start of the stage plays the light.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage])
}
