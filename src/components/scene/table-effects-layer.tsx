import { useReducedMotionConfig } from 'motion/react'
import { useEffect } from 'react'

import { useEffects } from '@/components/scene/use-effects'

export interface TableBurst {
  /** A new id plays a new burst. */
  id: string
  /** Small for a scoring step, large for the final score. */
  size: 'small' | 'large'
}

interface TableEffectsProps {
  burst: TableBurst | null
}

/** Moving light on the felt, behind the cards. */
export function TableEffects({ burst }: TableEffectsProps) {
  const isStill = useReducedMotionConfig() === true
  return isStill ? null : <MovingTableEffects burst={burst} />
}

const loadTableEffects = () =>
  import('@/components/scene/table-effects').then((module) => module.createTableEffects)

function MovingTableEffects({ burst }: TableEffectsProps) {
  const { containerRef, effectsRef } = useEffects(loadTableEffects)
  const id = burst?.id
  const size = burst?.size

  useEffect(() => {
    // Without effects, or while they load, there is nothing to play. A late burst would be wrong.
    if (id !== undefined && size) effectsRef.current?.burst(size)
  }, [id, size, effectsRef])

  // The class also hides the effects when the system setting changes while the page is open.
  return (
    <div
      ref={containerRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden"
    />
  )
}
