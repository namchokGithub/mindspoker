import { useReducedMotionConfig } from 'motion/react'
import { useImperativeHandle, type Ref } from 'react'

import { useEffects } from '@/components/scene/use-effects'
import type { Card } from '@/engine'

/** In seconds. The light of an evolution covers the card at this time, so its look can change. */
export const EVOLUTION_PEAK = 0.4

/** Light above the cards. The places are those of `getBoundingClientRect`. */
export interface CardEffects {
  /** Sparks rise from cards that fade away. */
  dissolve(places: DOMRect[]): void
  /** Light grows, covers each card at `EVOLUTION_PEAK`, and breaks into sparks. */
  evolve(places: DOMRect[]): void
  /** Ghosts of a card that scores again move away from it. */
  echo(place: DOMRect, card: Card): void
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
      dissolve: (places) => effectsRef.current?.dissolve(places),
      evolve: (places) => effectsRef.current?.evolve(places),
      echo: (place, card) => effectsRef.current?.echo(place, card),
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
