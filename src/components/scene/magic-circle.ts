import { Container, type Sprite } from 'pixi.js'

import { createContext, TURN, wave } from '@/components/scene/effects-scene'
import { suitPaths } from '@/components/scene/suit-paths'

/** In seconds. */
const APPEAR_DURATION = 0.4
const FLASH_DURATION = 0.7

const SIZE = 768
const MIDDLE = SIZE / 2

function strokeCircle(context: CanvasRenderingContext2D, radius: number, lineWidth: number) {
  context.lineWidth = lineWidth
  context.beginPath()
  context.arc(MIDDLE, MIDDLE, radius, 0, TURN)
  context.stroke()
}

/** A band with the four suits, twice around. */
export function paintSuitBand(): CanvasRenderingContext2D {
  const context = createContext(SIZE, SIZE)
  context.strokeStyle = 'white'
  context.fillStyle = 'white'
  context.globalAlpha = 0.16
  strokeCircle(context, 336, 62)
  context.globalAlpha = 1
  strokeCircle(context, 372, 7)
  strokeCircle(context, 300, 4)

  const suits = Object.values(suitPaths)
  for (let index = 0; index < 24; index++) {
    context.save()
    context.translate(MIDDLE, MIDDLE)
    context.rotate((index / 24) * TURN)
    context.translate(0, -336)
    if (index % 3 === 0) {
      context.scale(2, 2)
      context.translate(-12, -12)
      context.fill(new Path2D(suits[(index / 3) % suits.length]))
    } else context.fillRect(-2, -14, 4, 28)
    context.restore()
  }
  return context
}

/** Two squares and a thin circle, which make a star with eight points. */
export function paintStarSeal(): CanvasRenderingContext2D {
  const context = createContext(SIZE, SIZE)
  context.strokeStyle = 'white'
  strokeCircle(context, 200, 4)
  context.lineWidth = 5
  for (const offset of [0, 1 / 8]) {
    context.beginPath()
    for (let corner = 0; corner < 4; corner++) {
      const angle = (corner / 4 + offset) * TURN
      context.lineTo(MIDDLE + Math.cos(angle) * 290, MIDDLE + Math.sin(angle) * 290)
    }
    context.closePath()
    context.stroke()
  }
  return context
}

interface MagicCircleSprites {
  glow: Sprite
  band: Sprite
  seal: Sprite
}

/** A circle that lies on the table under the cards, and turns while they make a poker hand. */
export function createMagicCircle(stage: Container, { glow, band, seal }: MagicCircleSprites) {
  // The parts turn inside a flat container, so the circle keeps its place and shape.
  const circle = stage.addChild(new Container())
  circle.addChild(glow, band, seal)
  for (const sprite of [glow, band, seal]) {
    sprite.visible = true
    sprite.position.set(0, 0)
    sprite.setSize(2)
  }

  let element: HTMLElement | null = null
  let isAwake = false
  /** How much of it shows, from 0 to 1. */
  let level = 0
  let awokeAt = -Infinity
  let drawnAt = 0
  let radiusX = 0
  let radiusY = 0

  /** Fits it around the cards, but not over the text below or the edge of the table above them. */
  const place = (container: HTMLElement) => {
    if (!element) return
    const cards = element.getBoundingClientRect()
    const table = container.getBoundingClientRect()
    const y = cards.top + cards.height * 0.4 - table.top
    circle.position.set(cards.left + cards.width / 2 - table.left, y)
    radiusX = cards.width * 0.6
    radiusY = Math.min(cards.height * 0.64, y - 4)
  }

  return {
    duration: FLASH_DURATION,
    place,
    /** Shows it under an element, or flashes again when it already shows. Null lets it fade. */
    awaken(container: HTMLElement, cards: HTMLElement | null, time: number) {
      isAwake = cards !== null
      if (!cards) return
      element = cards
      awokeAt = time
      place(container)
    },
    draw(time: number) {
      const step = (time - drawnAt) / APPEAR_DURATION
      drawnAt = time
      level = Math.min(Math.max(level + (isAwake ? step : -step), 0), 1)
      circle.visible = level > 0
      if (!circle.visible) return
      const flash = Math.max(1 - (time - awokeAt) / FLASH_DURATION, 0) ** 2
      const scale = 0.7 + 0.3 * (1 - (1 - level) ** 3)
      circle.scale.set(radiusX * scale, radiusY * scale)
      band.rotation = time * 0.12
      seal.rotation = -time * 0.18
      glow.alpha = level * (0.3 + 0.08 * wave(time * 0.25) + 0.4 * flash)
      band.alpha = level * (0.6 + 0.12 * wave(time * 0.25) + 0.28 * flash)
      seal.alpha = level * (0.35 + 0.5 * flash)
    },
  }
}
