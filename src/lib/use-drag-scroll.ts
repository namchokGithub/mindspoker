import { useRef, type MouseEvent, type PointerEvent, type WheelEvent } from 'react'

/** A mouse that moves less than this is still clicking. */
const DRAG_THRESHOLD_PX = 5

/**
 * Lets a mouse scroll a container that has no scrollbar, by dragging it or with a wheel that only
 * goes up and down. Touch already scrolls by itself. Spread the result on the container.
 */
export function useDragScroll<T extends HTMLElement>() {
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null)
  const hasDragged = useRef(false)

  const stop = () => {
    drag.current = null
  }

  return {
    onPointerDown: ({ pointerType, button, clientX, clientY, currentTarget }: PointerEvent<T>) => {
      hasDragged.current = false
      if (pointerType !== 'mouse' || button !== 0) return
      const { scrollLeft, scrollTop } = currentTarget
      drag.current = { x: clientX, y: clientY, left: scrollLeft, top: scrollTop }
    },
    onPointerMove: ({ pointerId, buttons, clientX, clientY, currentTarget }: PointerEvent<T>) => {
      // The button can also be released outside the container.
      if (buttons === 0) stop()
      if (!drag.current) return
      const x = clientX - drag.current.x
      const y = clientY - drag.current.y
      if (!hasDragged.current) {
        if (Math.hypot(x, y) < DRAG_THRESHOLD_PX) return
        hasDragged.current = true
        // Not earlier, because a captured pointer does not click the item below it.
        currentTarget.setPointerCapture(pointerId)
      }
      currentTarget.scrollTo(drag.current.left - x, drag.current.top - y)
    },
    onPointerUp: stop,
    onPointerCancel: stop,
    onClickCapture: (event: MouseEvent<T>) => {
      // The end of a drag must not open an item. Clicks from the keyboard have no detail.
      if (hasDragged.current && event.detail > 0) event.stopPropagation()
    },
    onWheel: ({ deltaX, deltaY, currentTarget }: WheelEvent<T>) => {
      const canScrollDown = currentTarget.scrollHeight > currentTarget.clientHeight
      if (deltaX === 0 && !canScrollDown) currentTarget.scrollLeft += deltaY
    },
  }
}
