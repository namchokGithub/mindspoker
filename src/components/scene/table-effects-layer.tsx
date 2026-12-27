import { useReducedMotionConfig } from 'motion/react'
import { useEffect, type RefObject } from 'react'

import { useEffects } from '@/components/scene/use-effects'

export interface TableBurst {
  /** A new id plays a new burst. */
  id: string
  /** Small for a scoring step, large for the final score. */
  size: 'small' | 'large'
  /** The first burst of a play also sends light around the edge of the table. */
  isFirst: boolean
}

export interface TableEffectsProps {
  burst: TableBurst | null
  /** A value for each poker hand on the table, which wakes the magic circle. Null without a hand. */
  awakenedBy: string | null
  /** The cards that the magic circle is under. */
  cardsRef: RefObject<HTMLElement | null>
}

/** Moving light on the felt, behind the cards. */
export function TableEffects(props: TableEffectsProps) {
  const isStill = useReducedMotionConfig() === true
  return isStill ? null : <MovingTableEffects {...props} />
}

const loadTableEffects = () =>
  import('@/components/scene/table-effects').then((module) => module.createTableEffects)

function MovingTableEffects({ burst, awakenedBy, cardsRef }: TableEffectsProps) {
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
    effectsRef.current?.awaken(awakenedBy === null ? null : cardsRef.current)
  }, [awakenedBy, cardsRef, effectsRef])

  // The class also hides the effects when the system setting changes while the page is open.
  return (
    <div
      ref={containerRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] motion-reduce:hidden"
    />
  )
}
