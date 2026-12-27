import { animate, useReducedMotionConfig } from 'motion/react'
import { useLayoutEffect, useRef } from 'react'

import { formatCompact } from '@/lib/format-number'

interface RollingNumberProps {
  value: number
  /** In seconds. */
  duration?: number
  /** The number before the first count. */
  from?: number
  /** Jumps up when the value rises. */
  pops?: boolean
}

/**
 * Counts up or down to its value, also when it appears. A new value continues from the
 * number on the screen. Screen readers only get the value itself.
 */
export function RollingNumber({
  value,
  duration = 0.25,
  from = 0,
  pops = false,
}: RollingNumberProps) {
  const isInstant = useReducedMotionConfig() === true
  const ref = useRef<HTMLSpanElement>(null)
  const popRef = useRef<HTMLSpanElement>(null)
  const shown = useRef(from)

  useLayoutEffect(() => {
    // Written directly, so a frame does not render the page again.
    const show = (number: number) => {
      shown.current = number
      // Only the value itself may have decimals.
      if (ref.current)
        ref.current.textContent = formatCompact(number === value ? value : Math.round(number))
    }
    if (isInstant || shown.current === value) {
      show(value)
      return
    }
    if (pops && value > shown.current && popRef.current)
      animate(popRef.current, { scale: [1.35, 1] }, { duration: 0.3, ease: 'easeOut' })
    show(shown.current)
    const animation = animate(shown.current, value, {
      duration,
      ease: 'easeOut',
      onUpdate: show,
      onComplete: () => show(value),
    })
    return () => animation.stop()
    // A number that starts or stops to pop does not count again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration, isInstant])

  return (
    <>
      <span className="sr-only">{formatCompact(value)}</span>
      {/* The hidden value keeps the room it needs, so the text beside it moves less. */}
      <span ref={popRef} aria-hidden className="inline-grid justify-items-end *:[grid-area:1/1]">
        <span className="invisible">{formatCompact(value)}</span>
        <span ref={ref} />
      </span>
    </>
  )
}
