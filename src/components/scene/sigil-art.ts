import { createContext, TURN } from '@/components/scene/effects-scene'
import {
  createCircle,
  createGildedPainter,
  createLine,
  getPolar,
  SIGIL_REACH,
  type GildedPainter,
  type Point,
} from '@/components/scene/gilded-painter'
import type { PokerHandType, Suit } from '@/engine'

const SUITS: Suit[] = ['spades', 'hearts', 'clubs', 'diamonds']

/** From the simplest sigil to the richest one. */
const HAND_ORDER: PokerHandType[] = [
  'highCard',
  'pair',
  'twoPair',
  'threeOfAKind',
  'straight',
  'flush',
  'fullHouse',
  'fourOfAKind',
  'straightFlush',
  'royalStraightFlush',
]
export const MAX_SIGIL_LEVEL = HAND_ORDER.length - 1
export const getSigilLevel = (hand: PokerHandType) => HAND_ORDER.indexOf(hand)

const POINT_COUNT = 240
const getCirclePoints = (radius: number): Point[] =>
  Array.from({ length: POINT_COUNT }, (_, index) => getPolar(radius, index / POINT_COUNT))

/** Bands that weave through each other and make this many lobes: one for odd counts, two for even. */
function getKnot(lobes: number, radius: number, depth: number, turn = 0): Point[][] {
  const bandCount = lobes % 2 ? 1 : 2
  // One band goes around twice, so it meets itself between the lobes.
  const rounds = lobes % 2 ? 2 : 1
  return Array.from({ length: bandCount }, (_, band) =>
    Array.from({ length: POINT_COUNT }, (_, index) => {
      const part = index / POINT_COUNT
      const distance = radius + depth * Math.cos((lobes / bandCount) * part * TURN)
      return getPolar(distance, part * rounds + turn + band / lobes)
    }),
  )
}

/** The bands in the middle of each sigil. Light also runs along them. */
const knots: Record<PokerHandType, Point[][]> = {
  highCard: [getCirclePoints(0.36)],
  pair: getKnot(2, 0.33, 0.2, 0.25),
  twoPair: getKnot(4, 0.4, 0.17),
  threeOfAKind: getKnot(3, 0.37, 0.21),
  straight: getKnot(5, 0.4, 0.2),
  flush: getKnot(6, 0.43, 0.16),
  fullHouse: [...getKnot(3, 0.42, 0.19), ...getKnot(2, 0.2, 0.1, 0.25)],
  fourOfAKind: [...getKnot(4, 0.43, 0.18), ...getKnot(8, 0.4, 0.1)],
  straightFlush: [...getKnot(5, 0.44, 0.17), ...getKnot(10, 0.42, 0.1)],
  royalStraightFlush: [...getKnot(5, 0.46, 0.16), ...getKnot(16, 0.42, 0.11)],
}
export const getSigilBands = (hand: PokerHandType) => knots[hand]

/** The antique gold frame, which all hands share. A better hand has more in it. */
export function paintFrame(
  context: CanvasRenderingContext2D,
  hand: PokerHandType,
  isEnergy = false,
) {
  const painter = createGildedPainter(context, hand, isEnergy)
  const { around, mirror, carve, metal, stroke } = painter
  const level = getSigilLevel(hand)

  if (level >= 8) {
    around(32, (index) => {
      // The lilies and jewels are at the other places.
      if (index % 8) painter.drawRay(0.985, index % 4 === 0 ? 1.14 : index % 2 ? 1.045 : 1.09, 0.02)
    })
  }
  if (level >= 7) around(4, () => painter.drawLily(1.03, 0.1), 1 / 8)

  carve(createCircle(0.965), 0.02)
  carve(createCircle(0.925), 0.006)
  carve(createCircle(0.785), 0.013)
  carve(createCircle(0.752), 0.005)
  if (!isEnergy) {
    around(48, (index) => {
      const mark: Point[] = [
        [0, -0.915],
        [0, index % 4 ? -0.9 : -0.885],
      ]
      stroke(createLine(mark), 0.005, metal, 0.8)
    })
  }

  const runeCount = 8 + Math.ceil(level * 0.75) * 4
  around(
    runeCount,
    (index) => {
      const part = (index + 0.5) / runeCount
      const distanceToCoin = Math.abs(((part * 4 + 0.5) % 1) - 0.5) / 4
      if (distanceToCoin > 0.026) painter.drawRune(index * 5 + level, 0.848, 0.019)
    },
    0.5 / runeCount,
  )
  around(4, (index) => {
    // The hollow corners of the button frame, with a pearl at each end.
    mirror(() => {
      const hollow = new Path2D()
      hollow.arc(0, -0.86, 0.125, -0.15, 0.95)
      carve(hollow, 0.008)
      painter.drawPearl(...getPolar(0.795, 0.031), 0.012)
      painter.drawPearl(...getPolar(0.925, 0.029), 0.012)
    })
    painter.drawCoin(0.86, 0.088, SUITS[index])
  })
  around(4, () => painter.drawGem(0, -0.945, 0.034), 1 / 8)

  if (level >= 3) {
    const [count, radius] = level >= 7 ? [48, 0.046] : [32, 0.07]
    around(count, () => {
      const lace = new Path2D()
      lace.arc(0, -0.75, radius, 0.1, Math.PI - 0.1)
      carve(lace, 0.005)
      painter.drawPearl(0, -0.735 + radius, 0.006, metal)
    })
  }
  if (level >= 5) around(8, () => painter.drawStar(0.965, 0.045), 1 / 16)
}

function drawCoins(
  { around, drawCoin }: GildedPainter,
  suits: Suit[],
  radius: number,
  size: number,
  turn = 0,
) {
  around(suits.length, (index) => drawCoin(radius, size, suits[index]), turn)
}

/** What each hand has besides the frame. It has as many coins as the hand has cards. */
const seals: Record<PokerHandType, (painter: GildedPainter, bands: Point[][], suit: Suit) => void> =
  {
    highCard(painter) {
      painter.carve(createCircle(0.36), 0.012, painter.magic)
      painter.carve(createCircle(0.325), 0.005)
      painter.around(4, () => painter.drawCurls(0.4, 0.2, 1.15, 0.007))
    },
    pair(painter, bands) {
      for (const band of bands) painter.drawBand(band, 0.05)
      painter.around(2, () => {
        painter.drawLily(0.52, 0.13, painter.magic)
        painter.drawCurls(0.36, 0.24, 1.2)
      })
      drawCoins(painter, ['spades', 'hearts'], 0.53, 0.1, 0.25)
    },
    twoPair(painter, bands) {
      painter.around(4, () => painter.drawPetal(0.1, 0.42, 0.13), 1 / 8)
      for (const band of bands) painter.drawBand(band, 0.044)
      painter.around(4, () => painter.drawCurls(0.5, 0.2, 1.2), 1 / 8)
      drawCoins(painter, ['spades', 'hearts', 'spades', 'hearts'], 0.57, 0.092)
    },
    threeOfAKind(painter, bands) {
      painter.around(
        3,
        () => {
          painter.drawPetal(0.12, 0.7, 0.14)
          painter.drawLily(0.56, 0.13, painter.magic)
          painter.drawCurls(0.4, 0.24, 1.3)
        },
        1 / 6,
      )
      painter.drawBand(bands[0], 0.05)
      painter.around(3, () => painter.drawGem(0, -0.3, 0.03))
      drawCoins(painter, ['spades', 'hearts', 'clubs'], 0.58, 0.1)
    },
    straight(painter, bands) {
      painter.around(
        5,
        () => {
          painter.drawPetal(0.16, 0.7, 0.11)
          painter.drawCurls(0.52, 0.19, 1.3, 0.008)
          painter.drawPearl(0, -0.7, 0.016)
        },
        1 / 10,
      )
      painter.drawBand(bands[0], 0.042)
      painter.around(5, () => painter.drawGem(0, -0.36, 0.028))
      drawCoins(painter, [...SUITS, 'spades'], 0.6, 0.084)
    },
    flush(painter, bands, suit) {
      painter.around(
        6,
        () => {
          painter.drawPetal(0.2, 0.72, 0.12)
          painter.drawLily(0.62, 0.1, painter.magic)
          painter.drawCurls(0.42, 0.2, 1.3, 0.007)
        },
        1 / 12,
      )
      for (const band of bands) painter.drawBand(band, 0.04)
      painter.around(12, () => painter.drawPetal(0.24, 0.4, 0.05))
      drawCoins(painter, Array<Suit>(6).fill(suit), 0.6, 0.08)
    },
    fullHouse(painter, [three, ...pair]) {
      painter.around(6, () => painter.drawPetal(0.24, 0.72, 0.11), 1 / 12)
      painter.around(
        3,
        () => {
          painter.drawLily(0.62, 0.13)
          painter.drawCurls(0.44, 0.23, 1.35)
        },
        1 / 6,
      )
      painter.drawBand(three, 0.05)
      painter.drawPlate(0.3)
      for (const band of pair) painter.drawBand(band, 0.034)
      drawCoins(painter, ['spades', 'hearts', 'diamonds'], 0.6, 0.094)
      drawCoins(painter, ['clubs', 'hearts'], 0.29, 0.062, 0.25)
      painter.around(3, () => painter.drawGem(0, -0.44, 0.026))
    },
    fourOfAKind(painter, bands) {
      painter.around(8, () => painter.drawPetal(0.2, 0.72, 0.11), 1 / 16)
      painter.around(
        4,
        () => {
          painter.drawLily(0.56, 0.17)
          painter.drawCurls(0.4, 0.24, 1.35)
        },
        1 / 8,
      )
      for (const band of bands.slice(2)) painter.drawBand(band, 0.024)
      for (const band of bands.slice(0, 2)) painter.drawBand(band, 0.046)
      painter.around(4, () => {
        painter.drawGem(0, -0.36, 0.038)
        painter.mirror(() => painter.drawPearl(0.05, -0.36, 0.01))
      })
      drawCoins(painter, SUITS, 0.61, 0.1)
    },
    straightFlush(painter, [main, ...thin], suit) {
      painter.around(20, (index) =>
        painter.drawRay(0.27, index % 2 ? 0.55 : 0.7, 0.028, painter.magic),
      )
      painter.around(
        10,
        (index) => {
          painter.drawPetal(0.28, 0.72, 0.085)
          if (index % 2 === 0) painter.drawCurls(0.5, 0.18, 1.4, 0.007)
        },
        1 / 20,
      )
      for (const band of thin) painter.drawBand(band, 0.02)
      painter.drawBand(main, 0.044)
      drawRuneCircle(painter, 0.3, 14)
      painter.around(5, () => painter.drawGem(0, -0.36, 0.032))
      drawCoins(painter, Array<Suit>(5).fill(suit), 0.61, 0.088)
    },
    royalStraightFlush(painter, [main, ...thin], suit) {
      painter.around(40, (index) =>
        painter.drawRay(0.3, index % 2 ? 0.5 : index % 4 ? 0.62 : 0.72, 0.018, painter.magic),
      )
      painter.around(
        10,
        (index) => {
          painter.drawPetal(0.3, 0.735, 0.09)
          if (index % 2) return
          painter.drawLily(0.62, 0.13)
          painter.drawCurls(0.46, 0.22, 1.45, 0.007)
        },
        1 / 20,
      )
      for (const band of thin) painter.drawBand(band, 0.018)
      painter.drawBand(main, 0.05)
      drawRuneCircle(painter, 0.345, 18)
      painter.around(5, () => {
        painter.drawGem(0, -0.4, 0.036)
        painter.mirror(() => painter.drawPearl(0.05, -0.4, 0.01))
      })
      drawCoins(painter, Array<Suit>(5).fill(suit), 0.62, 0.094)
      painter.around(10, () => painter.drawStar(0.7, 0.04), 1 / 20)
    },
  }

/** The second circle of runes of the two best hands. */
function drawRuneCircle(painter: GildedPainter, radius: number, count: number) {
  painter.drawPlate(radius)
  painter.around(count, (index) => painter.drawRune(index * 2, radius - 0.045, 0.0145))
  painter.carve(createCircle(radius), 0.012)
  painter.carve(createCircle(radius - 0.09), 0.006)
}

/** The part inside the frame, which is different for each hand. */
export function paintSeal(
  context: CanvasRenderingContext2D,
  hand: PokerHandType,
  suit: Suit,
  isEnergy = false,
) {
  seals[hand](createGildedPainter(context, hand, isEnergy), knots[hand], suit)
}

export function paintCrown(): CanvasRenderingContext2D {
  const context = createContext(256, 256)
  createGildedPainter(context, 'royalStraightFlush').drawCrown(1)
  return context
}

/** Silk of light that flows away from the frame. */
export function paintSilk(): CanvasRenderingContext2D {
  const context = createContext(768, 768)
  context.translate(384, 384)
  context.scale(384 / SIGIL_REACH, 384 / SIGIL_REACH)
  const fade = context.createRadialGradient(0, 0, 0.7, 0, 0, 1.18)
  fade.addColorStop(0, 'rgb(255 255 255 / 0)')
  fade.addColorStop(0.25, 'white')
  fade.addColorStop(0.6, 'rgb(255 255 255 / 0.55)')
  fade.addColorStop(1, 'rgb(255 255 255 / 0)')
  context.strokeStyle = fade
  context.lineWidth = 0.006
  context.globalCompositeOperation = 'lighter'

  const [ribbons, threads] = [8, 44]
  for (let ribbon = 0; ribbon < ribbons; ribbon++) {
    const start = (ribbon + Math.random() * 0.5) / ribbons
    const length = 0.12 + Math.random() * 0.15
    const rise = 0.3 + Math.random() * 0.14
    const bow = 0.1 + Math.random() * 0.08
    for (let thread = 0; thread < threads; thread++) {
      const across = thread / (threads - 1)
      const points = Array.from({ length: 50 }, (_, index) => {
        const part = index / 49
        const swing = Math.sin(part * Math.PI * 1.6 + across * 1.5) * (0.35 + across * 0.65)
        const spread = across * 0.011 * Math.sin(part * Math.PI)
        return getPolar(0.74 + rise * part + bow * swing, start + length * part + spread)
      })
      const isEdge = thread === 0 || thread === threads - 1
      context.globalAlpha = 0.035 + 0.05 * Math.sin(across * Math.PI) ** 3 + (isEdge ? 0.12 : 0)
      context.stroke(createLine(points))
    }
  }
  return context
}
