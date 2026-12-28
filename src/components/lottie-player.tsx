import type { AnimationItem } from 'lottie-web'
import { useReducedMotionConfig } from 'motion/react'
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'

import { cn } from '@/lib/utils'

const IMAGES_URL = `${import.meta.env.BASE_URL}images/`

export interface LottiePlayerHandle {
  /** Plays from the start. Does nothing until the animation is ready. */
  replay: () => void
}

interface LottiePlayerProps {
  /** File names in `public/images`. The picture must look like the first frame. */
  animation: string
  picture: string
  /** The width and height of the picture. */
  size: number
  /** How long the animation waits between two rounds, in milliseconds. It never waits when missing. */
  pause?: number
  ref?: Ref<LottiePlayerHandle>
  className?: string
}

/** The still picture stays when motion is reduced or the animation cannot load. */
export function LottiePlayer({ className, ...props }: LottiePlayerProps) {
  const isStill = useReducedMotionConfig() === true

  return (
    <span className={cn('relative block', className)}>
      {isStill ? <StillPicture {...props} /> : <Animation {...props} />}
    </span>
  )
}

function StillPicture({
  picture,
  size,
  hidden = false,
}: Pick<LottiePlayerProps, 'picture' | 'size'> & { hidden?: boolean }) {
  return (
    <img
      src={IMAGES_URL + picture}
      alt=""
      width={size}
      height={size}
      draggable={false}
      className={cn('size-full', hidden && 'invisible')}
    />
  )
}

function Animation({ animation, picture, size, pause, ref }: LottiePlayerProps) {
  const containerRef = useRef<HTMLSpanElement>(null)
  const playerRef = useRef<AnimationItem>(null)
  const [isReady, setIsReady] = useState(false)

  useImperativeHandle(ref, () => ({ replay: () => playerRef.current?.goToAndPlay(0, true) }))

  useEffect(() => {
    let isActive = true
    let timer: ReturnType<typeof setTimeout> | undefined

    // Loaded on demand, because most pages do not need the player.
    import('lottie-web/build/player/lottie_light')
      .then(({ default: lottie }) => {
        if (!isActive || !containerRef.current) return
        const player = lottie.loadAnimation({
          container: containerRef.current,
          renderer: 'svg',
          loop: pause === undefined,
          path: IMAGES_URL + animation,
        })
        playerRef.current = player
        player.addEventListener('DOMLoaded', () => setIsReady(true))
        player.addEventListener('complete', () => {
          clearTimeout(timer)
          timer = setTimeout(() => player.goToAndPlay(0, true), pause)
        })
      })
      .catch((error) => console.warn('Could not load the animation', error))

    return () => {
      isActive = false
      clearTimeout(timer)
      playerRef.current?.destroy()
      playerRef.current = null
    }
  }, [animation, pause])

  return (
    <>
      <StillPicture picture={picture} size={size} hidden={isReady} />
      <span ref={containerRef} aria-hidden className="absolute inset-0 block" />
    </>
  )
}
