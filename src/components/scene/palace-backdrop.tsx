import { useReducedMotionConfig } from 'motion/react'

import { PalaceDrapes } from '@/components/scene/palace-drapes'
import { PalaceHall } from '@/components/scene/palace-hall'
import { useEffects } from '@/components/scene/use-effects'

interface PalaceBackdropProps {
  /** Dark and without moving effects, for pages with a lot to read. */
  isQuiet?: boolean
  /** Slowly changing light from the window, and floating cards on wide screens. */
  hasPlayEffects?: boolean
}

/** A palace hall behind the content of a page. The page must not have its own background. */
export function PalaceBackdrop({ isQuiet = false, hasPlayEffects = false }: PalaceBackdropProps) {
  const isStill = useReducedMotionConfig() === true

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <PalaceHall />
      {!isStill && !isQuiet && <Effects load={loadPalaceEffects} />}
      <PalaceDrapes />
      {isQuiet && <div className="absolute inset-0 bg-background/40" />}
      {/* Above the dark layer, which would hide it. */}
      {!isStill && hasPlayEffects && <Effects load={loadPlayEffects} />}
    </div>
  )
}

const loadPalaceEffects = () =>
  import('@/components/scene/palace-effects').then((module) => module.createPalaceEffects)

const loadPlayEffects = () =>
  import('@/components/scene/play-effects').then((module) => module.createPlayEffects)

function Effects({ load }: { load: typeof loadPalaceEffects }) {
  const { containerRef } = useEffects(load)

  // The class also hides the effects when the system setting changes while the page is open.
  return <div ref={containerRef} className="absolute inset-0 motion-reduce:hidden" />
}
