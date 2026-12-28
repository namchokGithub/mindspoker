import { animate } from 'motion/react'
import { useEffect, useRef, type RefObject } from 'react'

import { playBeam, playSeal } from '@/components/cards/play-seal'
import type { CardEffects, PlayImpact } from '@/components/scene/card-effects-layer'
import { isAnySuit } from '@/content/enhancements'
import { getEvolution } from '@/content/evolutions'
import type { Card, PokerHandType, ScoringStep } from '@/engine'
import type { ScoringStage } from '@/features/gameplay/use-score-sequence'

interface ScoringLights {
  /** The parts of a play are found inside this element by their data attributes. */
  stageRef: RefObject<HTMLElement | null>
  cardEffectsRef: RefObject<CardEffects | null>
  /** An empty element that covers the screen, for light between two cards. */
  sealLayerRef: RefObject<HTMLElement | null>
  deck: Card[]
  scoringCardIds: string[] | undefined
  stage: ScoringStage | undefined
  step: ScoringStep | undefined
  impact: PlayImpact | undefined
  hand: PokerHandType | undefined
  hasReachedTarget: boolean
}

/** The card whose special or evolved effect a step shows. */
function getSealedCardId(step: ScoringStep, deck: Card[]): string | undefined {
  if ('source' in step) return step.source.type === 'card' ? step.source.cardId : undefined
  // A Wild card adds nothing by itself, so it has no other step.
  if (step.type !== 'card' || step.pass > 1) return undefined
  const card = deck.find(({ id }) => id === step.cardId)
  return card && isAnySuit(card) ? card.id : undefined
}

/** The card that an evolution needs for its effect, if any. */
function getPartnerId(cardId: string, deck: Card[], scoringCardIds: string[]): string | undefined {
  const card = deck.find(({ id }) => id === cardId)
  const evolution = card?.evolutionId && getEvolution(card.evolutionId)
  if (!evolution || evolution.trigger !== 'cardScored' || !evolution.needsMatchingRank) return
  return deck.find(
    ({ id, rank }) => id !== cardId && rank === card.rank && scoringCardIds.includes(id),
  )?.id
}

/** Plays the seals and the light above the cards for each scoring step and for the final score. */
export function useScoringLights({
  stageRef,
  cardEffectsRef,
  sealLayerRef,
  deck,
  scoringCardIds = [],
  stage,
  step,
  impact,
  hand,
  hasReachedTarget,
}: ScoringLights) {
  const getElement = (selector: string) => stageRef.current?.querySelector(selector)
  const getPlace = (selector: string) => getElement(selector)?.getBoundingClientRect()
  const stopSeals = useRef<(() => void)[]>([])

  useEffect(() => {
    const cardId = step && getSealedCardId(step, deck)
    // A card in the hand can also have an effect. A card is never in both places here.
    const card = cardId && getElement(`[data-card-id='${cardId}']`)
    if (!card) return
    stopSeals.current.push(playSeal(card))
    const partnerId = getPartnerId(cardId, deck, scoringCardIds)
    const partner = partnerId && getElement(`[data-zone='table'] [data-card-id='${partnerId}']`)
    if (partner && sealLayerRef.current)
      stopSeals.current.push(playBeam(sealLayerRef.current, card, partner))
    // Only a new step plays a seal.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])

  // Nothing goes on after the scoring, also when it is skipped or the page closes.
  const isScoring = stage !== undefined
  useEffect(() => {
    if (!isScoring) return
    return () => {
      stopSeals.current.forEach((stop) => stop())
      stopSeals.current = []
    }
  }, [isScoring])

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
