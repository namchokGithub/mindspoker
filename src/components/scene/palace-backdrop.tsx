import { useReducedMotionConfig } from 'motion/react'
import { useEffect, useRef } from 'react'

import { PalaceDrapes } from '@/components/scene/palace-drapes'
import { PalaceHall } from '@/components/scene/palace-hall'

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

function PalaceEffects() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current!
    let isActive = true
    let stop = () => {}

    // Loaded on demand, so the page does not wait for Pixi.
    import('@/components/scene/palace-effects')
      .then(async ({ createPalaceEffects }) => {
        if (!isActive) return
        const effects = await createPalaceEffects(container)
        // The page may have closed while the effects were starting.
        if (isActive) stop = effects.destroy
        else effects.destroy()
      })
      .catch((error) => console.warn('Could not start the background effects', error))

    return () => {
      isActive = false
      stop()
    }
  }, [])

  // The class also hides the effects when the system setting changes while the page is open.
  return <div ref={containerRef} className="absolute inset-0 motion-reduce:hidden" />
}
