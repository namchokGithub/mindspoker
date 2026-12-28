import { useReducedMotionConfig } from 'motion/react'
import { useEffect } from 'react'

import { useEffects } from '@/components/scene/use-effects'
import type { PokerHandType, Suit } from '@/engine'

export interface TableBurst {
  /** A new id plays a new burst. */
  id: string
  /** Small for a scoring step, large for the final score. */
  size: 'small' | 'large'
  /** The first burst of a play also sends light around the edge of the table. */
  isFirst: boolean
}

/** What the sigil of a poker hand looks like. */
export interface SigilDesign {
  hand: PokerHandType
  /** On the coins of a hand in one suit. */
  suit: Suit
}

/** The magic of the poker hand on the table. */
export interface TableSigil extends SigilDesign {
  /** It rests while the hand is selected, and releases its power with the final score. */
  stage: 'resting' | 'charging' | 'released'
  /** How much power the scoring steps have given it, from 0 to 1. */
  charge: number
}

export interface TableEffectsProps {
  burst: TableBurst | null
  /** Null without a hand on the table. */
  sigil: TableSigil | null
}

/** Moving light on the felt, behind the cards. */
export function TableEffects(props: TableEffectsProps) {
  const isStill = useReducedMotionConfig() === true
  return isStill ? null : <MovingTableEffects {...props} />
}

const loadTableEffects = () =>
  import('@/components/scene/table-effects').then((module) => module.createTableEffects)

function MovingTableEffects({ burst, sigil }: TableEffectsProps) {
  const { containerRef, effectsRef } = useEffects(loadTableEffects)
  const id = burst?.id
  const size = burst?.size
  const isFirst = burst?.isFirst

  useEffect(() => {
    // Without effects, or while they load, there is nothing to play. A late burst would be wrong.
    if (id === undefined || !size) return
    effectsRef.current?.burst(size)
    if (isFirst) effectsRef.current?.flow()
  }, [id, size, isFirst, effectsRef])

  useEffect(() => {
    effectsRef.current?.showSigil(sigil)
    // The object is new in each render, so only its values count.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sigil?.hand, sigil?.suit, sigil?.stage, sigil?.charge])

  // The class also hides the effects when the system setting changes while the page is open.
  return (
    <div
      ref={containerRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] motion-reduce:hidden"
    />
  )
}
