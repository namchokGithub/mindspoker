import { Container, Sprite, type Texture } from 'pixi.js'

import {
  createContext,
  getTint,
  getToken,
  paintDot,
  TURN,
  wave,
} from '@/components/scene/effects-scene'
import type { Point } from '@/components/scene/palace-frame'
import { suitPaths } from '@/components/scene/suit-paths'
import type { Suit } from '@/engine'

export interface FloatingCard {
  suit: Suit
  /** The middle of its path on a wide and a tall page, as parts of the page. */
  wide: Point
  /** Missing when the page has no tall view. */
  tall?: Point
  /** 1 is the nearest and largest. */
  size: number
  turn: number
}

const CARD_WIDTH = 160
const CARD_HEIGHT = 224

/** Without a suit, it paints the back. */
function paintCard(suit?: Suit): CanvasRenderingContext2D {
  const context = createContext(CARD_WIDTH, CARD_HEIGHT)
  const isRed = suit === 'hearts' || suit === 'diamonds'
  const frame = (inset: number, radius: number) => {
    context.beginPath()
    context.roundRect(inset, inset, CARD_WIDTH - inset * 2, CARD_HEIGHT - inset * 2, radius)
  }
  // The empty border around the card keeps its edges smooth when it turns.
  frame(5, 14)
  context.fillStyle = getToken(suit ? 'card-face' : 'felt-edge')
  context.fill()
  context.strokeStyle = getToken('gold')
  context.lineWidth = 5
  context.stroke()
  frame(15, 8)
  context.lineWidth = 2
  context.stroke()

  const paintSuit = (x: number, y: number, size: number, path: string, isFlipped = false) => {
    context.save()
    context.translate(x, y)
    if (isFlipped) context.rotate(Math.PI)
    context.scale(size / 24, size / 24)
    context.translate(-12, -12)
    context.fill(new Path2D(path))
    context.restore()
  }
  if (suit) {
    context.fillStyle = getToken(isRed ? 'suit-red' : 'card-ink')
    paintSuit(80, 112, 84, suitPaths[suit])
    paintSuit(33, 36, 24, suitPaths[suit])
    paintSuit(127, 188, 24, suitPaths[suit], true)
    return context
  }
  context.translate(80, 112)
  context.lineWidth = 3
  for (const [x, y] of [
    [48, 76],
    [34, 54],
  ]) {
    context.beginPath()
    context.moveTo(0, -y)
    context.lineTo(x, 0)
    context.lineTo(0, y)
    context.lineTo(-x, 0)
    context.closePath()
    context.stroke()
  }
  context.beginPath()
  context.arc(0, 0, 20, 0, TURN)
  context.fillStyle = getToken('crimson')
  context.fill()
  context.stroke()
  return context
}

/** Magic cards that hang in the air, sway, and turn around now and then. */
export function createFloatingCards(
  stage: Container,
  addTexture: (context: CanvasRenderingContext2D) => Texture,
  floatingCards: FloatingCard[],
) {
  const back = addTexture(paintCard())
  const dot = addTexture(paintDot())
  const glowTint = getTint('candle')
  const container = stage.addChild(new Container())
  const cards = floatingCards.map((card, index) => {
    const face = addTexture(paintCard(card.suit))
    const glow = new Sprite({ texture: dot, anchor: 0.5, blendMode: 'add' })
    glow.tint = glowTint
    const sprite = new Sprite({ texture: face, anchor: 0.5 })
    container.addChild(glow, sprite)
    return { ...card, face, glow, sprite, phase: index * 0.37 }
  })

  return {
    container,
    draw(time: number, view: { width: number; height: number; isTall: boolean }) {
      for (const { sprite, glow, face, wide, tall, size, turn, phase } of cards) {
        const place = (view.isTall && tall) || wide
        const width = (view.isTall ? 0.056 : 0.082) * view.height * size
        const x = place.x * view.width + Math.sin(time * 0.23 + phase * TURN) * width * 0.25
        const y = place.y * view.height + Math.sin(time * 0.5 + phase * 9) * width * 0.35
        // Mostly shows its face, and turns around now and then.
        const flip = Math.cos(time * 0.35 + phase * TURN - Math.sin(time * 0.35 + phase * TURN))
        sprite.texture = flip > 0 ? face : back
        sprite.scale.set((width / CARD_WIDTH) * Math.max(Math.abs(flip), 0.04), width / CARD_WIDTH)
        sprite.rotation = turn + Math.sin(time * 0.31 + phase * 5) * 0.14
        sprite.position.set(x, y)
        // Far cards are dimmer, like the columns.
        sprite.alpha = 0.55 + size * 0.45
        glow.position.set(x, y)
        glow.setSize(width * 3.6)
        glow.alpha = 0.22 + 0.16 * wave(time * 0.12 + phase)
      }
    },
  }
}
