import type { Sprite } from 'pixi.js'

import type { Point } from '@/components/scene/palace-frame'

/** In seconds. */
const DURATION = 1.7
/** How much of its way a trail covers. */
const TRAIL = 0.55
/** Just inside the gold line, because the container cuts off everything outside it. */
const INSET = 4
const PATH_STEPS = 160

/** A length of a computed style, which keeps percentages. */
const toPixels = (length: string, whole: number) =>
  length.endsWith('%') ? (parseFloat(length) / 100) * whole : parseFloat(length)

/** The right half of the edge of an element, from its bottom middle to its top middle. */
function getHalfEdge(element: HTMLElement, width: number, height: number): Point[] {
  const { borderTopRightRadius, borderBottomRightRadius } = getComputedStyle(element)
  const getRadius = (radius: string): Point => {
    const [x, y = x] = radius.split(' ')
    return {
      x: Math.max(toPixels(x, width) - INSET, 0),
      y: Math.max(toPixels(y, height) - INSET, 0),
    }
  }
  const top = getRadius(borderTopRightRadius)
  const bottom = getRadius(borderBottomRightRadius)
  const right = width - INSET
  const corners = Array.from({ length: 49 }, (_, index) => (index / 48) * (Math.PI / 2))

  return [
    { x: width / 2, y: height - INSET },
    ...corners.map((angle) => ({
      x: right - bottom.x * (1 - Math.sin(angle)),
      y: height - INSET - bottom.y * (1 - Math.cos(angle)),
    })),
    ...corners.map((angle) => ({
      x: right - top.x * (1 - Math.cos(angle)),
      y: INSET + top.y * (1 - Math.sin(angle)),
    })),
    { x: width / 2, y: INSET },
  ]
}

/** Puts points at even distances on a line, so light on it has an even speed. */
function spaceEvenly(points: Point[]): Point[] {
  const lengths = points.map((point, index) => {
    const before = points[index - 1] ?? point
    return Math.hypot(point.x - before.x, point.y - before.y)
  })
  const step = lengths.reduce((total, length) => total + length, 0) / PATH_STEPS
  const spaced = [points[0]]
  let covered = 0
  for (let index = 1; index < points.length; index++) {
    const [from, to] = [points[index - 1], points[index]]
    while (spaced.length <= PATH_STEPS && spaced.length * step <= covered + lengths[index]) {
      const part = (spaced.length * step - covered) / lengths[index]
      spaced.push({ x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part })
    }
    covered += lengths[index]
  }
  return spaced
}

/**
 * Two lights that leave the seat of the player, run along the gold edge of the table on both sides,
 * and meet at the far end. The sprites are the parts of the trails, half of them for each side.
 */
export function createTableEnergy(sprites: Sprite[]) {
  const perSide = sprites.length / 2
  let path: Point[] = []
  /** On a short path the parts are closer together, so each one adds less light. */
  let strength = 1
  let width = 0
  let startedAt = -Infinity

  return {
    duration: DURATION,
    start(time: number) {
      startedAt = time
    },
    /** The edge follows the CSS shape of the element. */
    resize(element: HTMLElement, newWidth: number, height: number) {
      width = newWidth
      // A half table goes on beside the screen. The light skips that part, or it would be gone too long.
      const visibleRight = (width + window.innerWidth) / 2 + 20
      path = spaceEvenly(getHalfEdge(element, width, height)).filter(({ x }) => x <= visibleRight)
      const step = Math.hypot(path[1].x - path[0].x, path[1].y - path[0].y)
      strength = Math.min((path.length * step) / 1200, 1)
    },
    draw(time: number) {
      const part = (time - startedAt) / DURATION
      sprites.forEach((sprite, index) => {
        const behind = (index % perSide) / perSide
        // The trail goes on after its front has arrived, until all of it is there.
        const place = part * (1 + TRAIL) - behind * TRAIL
        const step = Math.round(place * (path.length - 1))
        const point = path[step]
        sprite.visible = part < 1 && point !== undefined
        if (!sprite.visible) return
        const before = path[step - 1] ?? point
        const direction = index < perSide ? 1 : -1
        sprite.position.set(width / 2 + (point.x - width / 2) * direction, point.y)
        // Long parts that overlap make one line of light. Every other part is a wide, faint glow.
        const isGlow = index % 2 === 1
        sprite.rotation = Math.atan2(point.y - before.y, (point.x - before.x) * direction)
        sprite.setSize(isGlow ? 130 : 80, (isGlow ? 64 : 20) * (1 - 0.4 * behind))
        sprite.alpha = strength * (isGlow ? 0.28 : 0.8) * (1 - behind) * Math.min(1, (1 - part) * 4)
      })
    },
  }
}
