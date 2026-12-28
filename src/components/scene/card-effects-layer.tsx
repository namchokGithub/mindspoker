import { useReducedMotionConfig } from 'motion/react'
import { useImperativeHandle, type Ref } from 'react'

import { useEffects } from '@/components/scene/use-effects'
import type { Card, PokerHandType } from '@/engine'

/** In seconds. The light of an evolution is strongest at this time, when the card shows its back and changes. */
export const EVOLUTION_PEAK = 0.4

/** In seconds. The gold of a final score arrives at this time, so the total can change. */
export const DELIVERY_ARRIVAL = 0.8

/** How much a play matters, which decides how strong its light is. */
export type PlayImpact = 'normal' | 'strong' | 'legendary'

/** Light above the cards. The places are those of `getBoundingClientRect`. */
export interface CardEffects {
  /** A few golden stars fall from a card that flies between two places after a delay in seconds. */
  trail(from: DOMRect, to: DOMRect, delay: number): void
  /** Sparks rise from cards that fade away. */
  dissolve(places: DOMRect[]): void
  /** Light grows around each card until `EVOLUTION_PEAK`, and breaks into sparks. */
  evolve(places: DOMRect[]): void
  /** Ghosts of a card that scores again move away from it. */
  echo(place: DOMRect, card: Card): void
  /** Magic runs from a modifier to the card or the number that it changes. */
  cast(from: DOMRect, to: DOMRect): void
  /**
   * A final score bursts into gold, which arrives at the total at `DELIVERY_ARRIVAL`. Around it, a
   * strong play sends out a pulse of magic, and a legendary one an explosion,
   * in the color of the hand.
   */
  deliver(from: DOMRect, to: DOMRect, impact: PlayImpact, hand: PokerHandType): void
  /** Golden energy bursts from the total when it reaches the target. */
  reachTarget(total: DOMRect): void
}

interface CardEffectsLayerProps {
  /** Its functions do nothing with reduced motion, or while the effects load. */
  ref: Ref<CardEffects>
}

export function CardEffectsLayer({ ref }: CardEffectsLayerProps) {
  const isStill = useReducedMotionConfig() === true
  return isStill ? null : <MovingCardEffects ref={ref} />
}

const loadCardEffects = () =>
  import('@/components/scene/card-effects').then((module) => module.createCardEffects)

function MovingCardEffects({ ref }: CardEffectsLayerProps) {
  const { containerRef, effectsRef } = useEffects(loadCardEffects)

  useImperativeHandle(
    ref,
    () => ({
      trail: (from, to, delay) => effectsRef.current?.trail(from, to, delay),
      dissolve: (places) => effectsRef.current?.dissolve(places),
      evolve: (places) => effectsRef.current?.evolve(places),
      echo: (place, card) => effectsRef.current?.echo(place, card),
      cast: (from, to) => effectsRef.current?.cast(from, to),
      deliver: (from, to, impact, hand) => effectsRef.current?.deliver(from, to, impact, hand),
      reachTarget: (total) => effectsRef.current?.reachTarget(total),
    }),
    [effectsRef],
  )

  // The class also hides the effects when the system setting changes while the page is open.
  return (
    <div
      ref={containerRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden motion-reduce:hidden"
    />
  )
}
