import { ARCANE_GRADIENTS } from '@/components/scene/arcane-gradients'
import { getToken, TURN } from '@/components/scene/effects-scene'
import { suitPaths } from '@/components/scene/suit-paths'
import type { PokerHandType, Suit } from '@/engine'

export type Point = readonly [number, number]

/** Half of a drawing, in radii of its frame. The room outside the frame is for rays and lilies. */
export const SIGIL_REACH = 1.2

/** A point on a circle. The parts of a turn start at the top. */
export const getPolar = (radius: number, part: number): Point => [
  Math.sin(part * TURN) * radius,
  -Math.cos(part * TURN) * radius,
]

export const createCircle = (radius: number, x = 0, y = 0) => {
  const path = new Path2D()
  path.arc(x, y, radius, 0, TURN)
  return path
}

export function createLine(points: readonly Point[], isClosed = false): Path2D {
  const path = new Path2D()
  for (const [x, y] of points) path.lineTo(x, y)
  if (isClosed) path.closePath()
  return path
}

const RUNES = [
  'M0 0V3M0 0Q2 .4 1.6 1.4Q1.2 2 0 1.6',
  'M0 3Q0 0 1 0Q2 0 2 3M.4 1.8H1.6',
  'M1 0V3M0 .8Q1 1.8 2 .8',
  'M0 0Q2 1.5 0 3M2 0Q0 1.5 2 3',
  'M0 0V3M2 0V3M0 1.1Q1 2.2 2 1.1',
  'M1 0Q-.6 1.5 1 3Q2.6 1.5 1 0M1 1V2',
  'M2 .3Q0 -.3 0 1.2Q0 3.2 2 2.7M.9 1.5H2',
  'M1 0V3M0 0Q0 1.4 1 1.4Q2 1.4 2 0',
  'M0 .4Q1 -.6 2 .4Q2 1.6 1 1.6V3M0 2.4H2',
]

const LILY =
  'M0 -1C.3 -.62 .24 -.3 .1 0L-.1 0C-.24 -.3 -.3 -.62 0 -1Z' +
  'M.13 -.02C.18 -.42 .62 -.66 .72 -.32C.76 -.1 .52 -.06 .5 -.2C.4 -.26 .32 -.12 .3 .02Z' +
  'M-.13 -.02C-.18 -.42 -.62 -.66 -.72 -.32C-.76 -.1 -.52 -.06 -.5 -.2C-.4 -.26 -.32 -.12 -.3 .02Z' +
  'M-.32 .04H.32V.14H-.32ZM-.15 .18L0 .5L.15 .18Z'

const STAR = 'M0 -1Q.13 -.13 1 0Q.13 .13 0 1Q-.13 .13 -1 0Q-.13 -.13 0 -1Z'

/** A line that curls up more and more. */
function getCurl(length: number, turns: number): Point[] {
  const steps = 60
  const points: Point[] = [[0, 0]]
  let x = 0
  let y = 0
  for (let step = 1; step <= steps; step++) {
    const angle = turns * TURN * (step / steps) ** 2
    x += (Math.sin(angle) * length) / steps
    y -= (Math.cos(angle) * length) / steps
    points.push([x, y])
  }
  return points
}

type Paint = string | CanvasGradient

export type GildedPainter = ReturnType<typeof createGildedPainter>

/**
 * Clears a drawing and returns tools for carved gold, in the style of the frame of the main button
 * and the coins around the logo. The frame of a sigil has radius 1. For energy, the same tools draw
 * only thin white lines, which the light of the magic follows.
 */
export function createGildedPainter(
  context: CanvasRenderingContext2D,
  hand: PokerHandType,
  isEnergy = false,
) {
  const half = context.canvas.width / 2
  context.reset()
  context.translate(half, half)
  context.scale(half / SIGIL_REACH, half / SIGIL_REACH)
  context.lineJoin = context.lineCap = 'round'

  const [shadow, highlight, edge] = ARCANE_GRADIENTS[hand]
  const [gold, light, deep, groove, ivory] = [
    'gold',
    'gold-light',
    'gold-deep',
    'hall-shadow',
    'card-face',
  ].map(getToken)

  // Light falls on the metal from several sides, like on a polished coin.
  const metal = context.createConicGradient(-0.6, 0, 0)
  for (let index = 0; index <= 8; index++) metal.addColorStop(index / 8, index % 2 ? light : gold)
  const magic = context.createRadialGradient(0, 0, 0.05, 0, 0, 0.8)
  magic.addColorStop(0, shadow)
  magic.addColorStop(0.55, highlight)
  magic.addColorStop(1, edge)

  const stroke = (path: Path2D, width: number, paint: Paint, alpha = 1) => {
    context.globalAlpha = alpha
    context.lineWidth = width
    context.strokeStyle = paint
    context.stroke(path)
    context.globalAlpha = 1
  }
  const fill = (path: Path2D, paint: Paint, alpha = 1) => {
    context.globalAlpha = alpha
    context.fillStyle = paint
    context.fill(path)
    context.globalAlpha = 1
  }
  /** Draws with the origin at a place and with another size. */
  const at = (x: number, y: number, size: number, draw: () => void) => {
    context.save()
    context.translate(x, y)
    context.scale(size, size)
    draw()
    context.restore()
  }
  /** Draws the same several times around the middle. */
  const around = (count: number, draw: (index: number) => void, turn = 0) => {
    for (let index = 0; index < count; index++) {
      context.save()
      context.rotate((index / count + turn) * TURN)
      draw(index)
      context.restore()
    }
  }
  /** Draws on the right, and then its reflection. */
  const mirror = (draw: () => void) => {
    draw()
    context.save()
    context.scale(-1, 1)
    draw()
    context.restore()
  }

  /** A carved line: a dark groove, metal, and a thin edge of light. */
  const carve = (path: Path2D, width: number, paint: Paint = metal) => {
    if (isEnergy) return stroke(path, width * 0.5, 'white')
    stroke(path, width * 2, groove, 0.8)
    stroke(path, width * 1.4, deep)
    stroke(path, width, paint)
    at(-width * 0.16, -width * 0.2, 1, () => stroke(path, width * 0.25, 'white', 0.7))
  }
  /** A band with two edges and dark enamel between them. */
  const drawBand = (points: readonly Point[], width: number) => {
    const path = createLine(points, true)
    if (isEnergy) return stroke(path, width * 0.22, 'white')
    stroke(path, width * 1.6, groove, 0.85)
    stroke(path, width * 1.2, deep)
    stroke(path, width, magic)
    stroke(path, width * 0.5, groove)
    stroke(path, width * 0.16, highlight, 0.9)
  }
  const drawPearl = (x: number, y: number, radius: number, paint: Paint = light) => {
    if (isEnergy) return
    fill(createCircle(radius * 1.45, x, y), groove, 0.8)
    fill(createCircle(radius, x, y), paint)
    fill(createCircle(radius * 0.4, x - radius * 0.3, y - radius * 0.3), 'white', 0.9)
  }
  const drawCurls = (radius: number, length: number, turns: number, width = 0.009) =>
    mirror(() =>
      at(0, -radius, 1, () => {
        context.rotate(0.5)
        const points = getCurl(length, turns)
        carve(createLine(points), width)
        const [x, y] = points[points.length - 1]
        drawPearl(x, y, width * 1.5)
      }),
    )
  /** A pointed leaf of enamel between two distances from the middle. */
  const drawPetal = (from: number, to: number, width: number) => {
    const length = to - from
    const [low, high] = [-(from + length * 0.3), -(from + length * 0.68)]
    const path = new Path2D(
      `M0 ${-from}C${width} ${low} ${width * 0.8} ${high} 0 ${-to}` +
        `C${-width * 0.8} ${high} ${-width} ${low} 0 ${-from}Z`,
    )
    if (!isEnergy) fill(path, shadow, 0.3)
    carve(path, 0.006, magic)
  }
  /** A thin blade that points away from the middle. */
  const drawRay = (from: number, to: number, halfWidth: number, paint: Paint = metal) => {
    const path = createLine(
      [
        [-halfWidth, -from],
        [0, -to],
        [halfWidth, -from],
      ],
      true,
    )
    if (isEnergy) return stroke(path, 0.003, 'white')
    stroke(path, 0.014, groove, 0.8)
    fill(path, paint)
    stroke(path, 0.003, deep)
  }
  /** The jewel at the sides of the main button. */
  const drawGem = (x: number, y: number, size: number) =>
    at(x, y, size, () => {
      const drawShape = (halfWidth: number, left = -halfWidth) =>
        createLine(
          [
            [0, -1.25],
            [halfWidth, 0],
            [0, 1.25],
            [left, 0],
          ],
          true,
        )
      const outline = drawShape(1)
      if (isEnergy) return stroke(outline, 0.14, 'white')
      stroke(outline, 0.8, groove, 0.85)
      stroke(outline, 0.5, deep)
      stroke(outline, 0.32, light)
      const shine = context.createLinearGradient(-0.6, -1, 0.6, 1)
      shine.addColorStop(0, 'white')
      shine.addColorStop(0.35, highlight)
      shine.addColorStop(1, shadow)
      fill(outline, shine)
      fill(drawShape(0.35), 'white', 0.28)
    })
  /** A dark coin with a suit, like those around the logo. */
  const drawCoin = (radius: number, size: number, suit: Suit) =>
    at(0, -radius, size, () => {
      if (isEnergy) return stroke(createCircle(1), 0.08, 'white')
      fill(createCircle(1.22), groove, 0.9)
      stroke(createCircle(1), 0.3, deep)
      stroke(createCircle(1), 0.2, light)
      stroke(createCircle(0.78), 0.05, gold, 0.8)
      const isRed = suit === 'hearts' || suit === 'diamonds'
      at(-0.5, -0.5, 1 / 24, () =>
        fill(new Path2D(suitPaths[suit]), isRed ? ARCANE_GRADIENTS.fourOfAKind[1] : ivory),
      )
    })
  const drawLily = (radius: number, size: number, paint: Paint = light) =>
    at(0, -radius, size, () => {
      const path = new Path2D(LILY)
      if (isEnergy) return stroke(path, 0.05, 'white')
      stroke(path, 0.22, groove, 0.8)
      stroke(path, 0.1, deep)
      fill(path, paint)
    })
  /** The star with four points of the logo. */
  const drawStar = (radius: number, size: number) =>
    at(0, -radius, size, () => {
      if (isEnergy) return
      const path = new Path2D(STAR)
      stroke(path, 0.3, groove, 0.7)
      fill(path, light)
    })
  const drawRune = (index: number, radius: number, size: number) =>
    at(0, -radius, size, () => {
      context.translate(-1, -1.5)
      const path = new Path2D(RUNES[index % RUNES.length])
      if (isEnergy) return stroke(path, 0.22, 'white')
      stroke(path, 0.75, groove, 0.8)
      stroke(path, 0.36, light)
    })
  /** A dark plate, so the lines on it stay clear. */
  const drawPlate = (radius: number) => {
    if (!isEnergy) fill(createCircle(radius), groove, 0.92)
  }
  const drawCrown = (size: number) =>
    at(0, 0, size, () => {
      const top = new Path2D(
        'M-.72 .42L-.95 -.42Q-.6 -.02 -.45 -.12Q-.2 -.3 0 -.85Q.2 -.3 .45 -.12Q.6 -.02 .95 -.42L.72 .42Z',
      )
      const base = new Path2D('M-.74 .5H.74V.68H-.74Z')
      const shine = context.createLinearGradient(0, -0.8, 0, 0.7)
      shine.addColorStop(0, highlight)
      shine.addColorStop(0.6, edge)
      shine.addColorStop(1, deep)
      for (const path of [top, base]) {
        stroke(path, 0.22, groove, 0.9)
        fill(path, shine)
      }
      stroke(top, 0.06, deep)
      drawPearl(0, -0.93, 0.1)
      mirror(() => {
        drawPearl(0.95, -0.48, 0.1)
        drawGem(0.42, 0.18, 0.1)
      })
      drawGem(0, 0.06, 0.17)
    })

  return {
    magic,
    metal,
    stroke,
    around,
    mirror,
    carve,
    drawBand,
    drawPearl,
    drawCurls,
    drawPetal,
    drawRay,
    drawGem,
    drawCoin,
    drawLily,
    drawStar,
    drawRune,
    drawPlate,
    drawCrown,
  }
}
