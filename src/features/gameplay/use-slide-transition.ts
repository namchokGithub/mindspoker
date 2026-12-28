import { useReducedMotionConfig } from 'motion/react'
import { useLayoutEffect, useRef, type RefObject } from 'react'

const DURATION_MS = 200

const getItems = (container: HTMLElement | null) => [
  ...(container?.querySelectorAll<HTMLElement>('[data-slide-id]') ?? []),
]

/**
 * Moves the items with a `data-slide-id` to their new places when `state` changes, and fades in new
 * ones. Call the result right before the change. It does what `layout` of Motion does, but costs
 * nothing until then, so a window with many cards opens faster.
 */
export function useSlideTransition(
  containerRef: RefObject<HTMLElement | null>,
  state: unknown,
): () => void {
  const isStill = useReducedMotionConfig() === true
  const oldPlaces = useRef(new Map<string, DOMRect>())

  useLayoutEffect(() => {
    if (isStill || oldPlaces.current.size === 0) return
    const items = getItems(containerRef.current)
    // A running transition would change the places.
    for (const item of items) item.getAnimations().forEach((animation) => animation.cancel())
    // All places are read before anything moves, so the layout is only computed once.
    const places = items.map((item) => item.getBoundingClientRect())
    items.forEach((item, index) => {
      const from = oldPlaces.current.get(item.dataset.slideId!)
      const to = places[index]
      item.animate(
        from
          ? [{ translate: `${from.x - to.x}px ${from.y - to.y}px` }, { translate: '0px 0px' }]
          : [{ opacity: 0 }, { opacity: 1 }],
        { duration: DURATION_MS, easing: 'ease-out' },
      )
    })
    // Nothing else moves the items.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state])

  return () => {
    oldPlaces.current = new Map(
      getItems(containerRef.current).map((item) => [
        item.dataset.slideId!,
        item.getBoundingClientRect(),
      ]),
    )
  }
}
