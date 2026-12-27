import { useReducedMotionConfig } from 'motion/react'

import { PalaceDrapes } from '@/components/scene/palace-drapes'
import { PalaceHall } from '@/components/scene/palace-hall'
import { useEffects } from '@/components/scene/use-effects'

interface PalaceBackdropProps {
  /** Dark and without moving effects, for pages with a lot to read. */
  isQuiet?: boolean
}

/** A palace hall behind the content of a page. The page must not have its own background. */
export function PalaceBackdrop({ isQuiet = false }: PalaceBackdropProps) {
  const isStill = useReducedMotionConfig() === true

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <PalaceHall />
      {!isStill && !isQuiet && <PalaceEffects />}
      <PalaceDrapes />
      {isQuiet && <div className="absolute inset-0 bg-background/80" />}
    </div>
  )
}

const loadPalaceEffects = () =>
  import('@/components/scene/palace-effects').then((module) => module.createPalaceEffects)

function PalaceEffects() {
  const { containerRef } = useEffects(loadPalaceEffects)

  // The class also hides the effects when the system setting changes while the page is open.
  return <div ref={containerRef} className="absolute inset-0 motion-reduce:hidden" />
}
