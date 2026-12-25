import { useReducedMotionConfig } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

const IMAGES_URL = `${import.meta.env.BASE_URL}images/`

/** The still image stays when motion is reduced or the animation cannot load. */
export function AnimatedLogo({ className }: { className?: string }) {
  const isStill = useReducedMotionConfig() === true

  return <div className={cn('relative', className)}>{isStill ? <StillLogo /> : <Animation />}</div>
}

function StillLogo({ hidden = false }: { hidden?: boolean }) {
  return (
    <img
      src={`${IMAGES_URL}mindspoker-512x512.webp`}
      alt=""
      width={512}
      height={512}
      className={cn('size-full', hidden && 'invisible')}
    />
  )
}

function Animation() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    let isActive = true
    let stop = () => {}

    // Loaded on demand, because only this page needs the player.
    import('lottie-web/build/player/lottie_light')
      .then(({ default: lottie }) => {
        if (!isActive || !containerRef.current) return
        const animation = lottie.loadAnimation({
          container: containerRef.current,
          renderer: 'svg',
          path: `${IMAGES_URL}lottie.json`,
        })
        animation.addEventListener('DOMLoaded', () => setIsReady(true))
        stop = () => animation.destroy()
      })
      .catch((error) => console.warn('Could not load the logo animation', error))

    return () => {
      isActive = false
      stop()
    }
  }, [])

  return (
    <>
      <StillLogo hidden={isReady} />
      <div ref={containerRef} aria-hidden className="absolute inset-0" />
    </>
  )
}
