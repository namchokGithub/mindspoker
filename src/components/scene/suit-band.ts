import { createContext, TURN } from '@/components/scene/effects-scene'
import { suitPaths } from '@/components/scene/suit-paths'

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
