import { useReducedMotionConfig } from 'motion/react'

import { useEffects } from '@/components/scene/use-effects'

/** What was won. */
export type Celebration = 'round' | 'run'

/** Celebrates once, when it appears. It belongs behind the panel of a dialog, above its dark layer. */
export function CelebrationLayer({ celebration }: { celebration: Celebration }) {
  const isStill = useReducedMotionConfig() === true
  return isStill ? null : <MovingCelebration load={loaders[celebration]} />
}

const createLoader = (celebration: Celebration) => () =>
  import('@/components/scene/celebration-effects').then(
    ({ createCelebration }) =>
      (container: HTMLElement) =>
        createCelebration(container, celebration),
  )

/** The same functions between renders, so the effects start only once. */
const loaders = { round: createLoader('round'), run: createLoader('run') }

function MovingCelebration({ load }: { load: ReturnType<typeof createLoader> }) {
  const { containerRef } = useEffects(load)

  // The class also hides the effects when the system setting changes while the page is open.
  return (
    <div
      ref={containerRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden motion-reduce:hidden"
    />
  )
}
