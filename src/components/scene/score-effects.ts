import type { Texture } from 'pixi.js'

import {
  DELIVERY_ARRIVAL,
  type CardEffects,
  type PlayImpact,
} from '@/components/scene/card-effects-layer'
import { createContext, getTint, paintDot, TURN } from '@/components/scene/effects-scene'
import { paintStarSeal, paintSuitBand } from '@/components/scene/magic-circle'
import {
  easeOut,
  getMiddle,
  paintSpark,
  paintStar,
  pick,
  ramp,
  type createParticles,
} from '@/components/scene/particles'

/** Casts that can run at once. */
const MAX_CASTS = 6
/** The line of a cast is this many long parts that overlap, each with a glow. */
const LINE_PARTS = 18
const CAST_SPARKS = 7

/** In seconds. The front of a cast needs this long to its target, and the end leaves this much later. */
const CAST_TRAVEL = 0.2
const CAST_TRAIL = 0.22
const CAST_BURST = 0.28
const BURST_DURATION = 0.7

/** The table is about this wide in pixels, or as wide as a small screen. */
const TABLE_WIDTH = 640

type Color = 'gold' | 'gold-light' | 'candle' | 'crimson' | 'arcane'

/** Light that grows out of a number and is empty in the middle, so the number stays readable. */
interface Shape {
  look: 'wave' | 'rays' | 'band' | 'seal'
  color: Color
  /** In seconds. */
  delay: number
  duration: number
  /** Its last width, in parts of the table. */
  width: number
  /** Its height, in parts of its width. A shape that turns must be round. */
  aspect: number
  /** How far it turns while it shows, in radians. */
  spin: number
  alpha: number
}

const goldSparks: Color[] = [
  ...Array<Color>(4).fill('gold'),
  ...Array<Color>(3).fill('gold-light'),
  'candle',
  'candle',
  'crimson',
]

interface Delivery {
  shapes: Shape[]
  sparks: number
  /** One of these at random for each spark. */
  sparkColors: Color[]
  /** How far the sparks spread before they fly to the total, in heights of the number. */
  reach: number
  /** Compared with a strong play. */
  sparkSize: number
  arrivalSize: number
}

const pulse: Shape = {
  look: 'wave',
  color: 'arcane',
  delay: 0,
  duration: 0.36,
  width: 1.25,
  aspect: 0.62,
  spin: 0,
  alpha: 0.75,
}

const rays: Shape = { ...pulse, look: 'rays', aspect: 1, spin: 0.25 }
const sigil: Shape = { ...rays, look: 'band', duration: 0.7, width: 0.72, spin: 0.9, alpha: 1 }

const deliveries: Record<PlayImpact, Delivery> = {
  normal: {
    shapes: [{ ...pulse, color: 'gold', width: 0.4, alpha: 0.35 }],
    sparks: 38,
    sparkColors: goldSparks,
    reach: 1.8,
    sparkSize: 0.7,
    arrivalSize: 0.75,
  },
  strong: {
    shapes: [
      { ...pulse, color: 'candle', width: 0.75, alpha: 0.6 },
      { ...pulse, delay: 0.02 },
      { ...pulse, delay: 0.13 },
      { ...pulse, delay: 0.24 },
    ],
    sparks: 90,
    sparkColors: goldSparks,
    reach: 3.8,
    sparkSize: 1,
    arrivalSize: 1,
  },
  legendary: {
    shapes: [
      { ...rays, duration: 0.55, width: 1.7 },
      { ...rays, color: 'candle', duration: 0.45, width: 1.3, spin: -0.3 },
      { ...pulse, duration: 0.45, width: 1.8, alpha: 1 },
      { ...pulse, color: 'candle', delay: 0.07, duration: 0.45, width: 1.45, alpha: 0.9 },
      sigil,
      { ...sigil, look: 'seal', color: 'gold-light', spin: -0.9 },
    ],
    sparks: 200,
    sparkColors: [...goldSparks, ...Array<Color>(7).fill('arcane')],
    reach: 8,
    sparkSize: 1.1,
    arrivalSize: 1.5,
  },
}

const burst: Shape[] = [
  { ...rays, color: 'candle', duration: 0.5, width: 1.4 },
  { ...pulse, color: 'gold-light', duration: 0.4, width: 1.3, alpha: 0.9 },
  { ...pulse, color: 'candle', delay: 0.08, duration: 0.4, width: 0.95, alpha: 0.9 },
]
const BURST_STREAKS = 80

const MAX_SHAPES = Math.max(...Object.values(deliveries).map(({ shapes }) => shapes.length))
const MAX_SPARKS = Math.max(...Object.values(deliveries).map(({ sparks }) => sparks))

/** A ring with a bright edge, and light that fades towards its empty middle. */
function paintWave(): CanvasRenderingContext2D {
  const context = createContext(512, 512)
  const light = context.createRadialGradient(256, 256, 170, 256, 256, 256)
  light.addColorStop(0, 'rgb(255 255 255 / 0)')
  light.addColorStop(0.6, 'rgb(255 255 255 / 0.25)')
  light.addColorStop(0.85, 'white')
  light.addColorStop(1, 'rgb(255 255 255 / 0)')
  context.fillStyle = light
  context.fillRect(0, 0, 512, 512)
  return context
}

/** Thin rays of different lengths around an empty middle, with a glow between them. */
function paintRays(): CanvasRenderingContext2D {
  const context = createContext(512, 512)
  context.translate(256, 256)
  const glow = context.createRadialGradient(0, 0, 40, 0, 0, 256)
  glow.addColorStop(0, 'rgb(255 255 255 / 0)')
  glow.addColorStop(0.25, 'rgb(255 255 255 / 0.4)')
  glow.addColorStop(1, 'rgb(255 255 255 / 0)')
  context.fillStyle = glow
  context.fillRect(-256, -256, 512, 512)
  const count = 32
  for (let index = 0; index < count; index++) {
    const length = index % 2 === 0 ? 256 : 150 + Math.random() * 60
    const light = context.createLinearGradient(50, 0, length, 0)
    light.addColorStop(0, 'rgb(255 255 255 / 0)')
    light.addColorStop(0.2, 'white')
    light.addColorStop(1, 'rgb(255 255 255 / 0)')
    context.fillStyle = light
    context.save()
    context.rotate(((index + (Math.random() - 0.5) * 0.6) / count) * TURN)
    context.beginPath()
    context.moveTo(50, 0)
    context.lineTo(length * 0.45, -5)
    context.lineTo(length, 0)
    context.lineTo(length * 0.45, 5)
    context.fill()
    context.restore()
  }
  return context
}

/** The light of a score on its way: from modifiers to the numbers, and from there to the total. */
export function createScoreEffects(
  container: HTMLElement,
  addTexture: (context: CanvasRenderingContext2D) => Texture,
  addPool: ReturnType<typeof createParticles>['addPool'],
): Pick<CardEffects, 'cast' | 'deliver' | 'reachTarget'> {
  const dot = addTexture(paintDot())
  const star = addTexture(paintStar())
  const spark = addTexture(paintSpark())
  const looks: Record<Shape['look'], Texture> = {
    wave: addTexture(paintWave()),
    rays: addTexture(paintRays()),
    band: addTexture(paintSuitBand()),
    seal: addTexture(paintStarSeal()),
  }
  const tints: Record<Color, number> = {
    gold: getTint('gold'),
    'gold-light': getTint('gold-light'),
    candle: getTint('candle'),
    crimson: getTint('crimson'),
    arcane: getTint('arcane'),
  }

  // Later pools are in front.
  const showLineGlow = addPool(MAX_CASTS * LINE_PARTS)
  const showLine = addPool(MAX_CASTS * LINE_PARTS)
  const showCastLight = addPool(MAX_CASTS * 3)
  const showCastSpark = addPool(MAX_CASTS * CAST_SPARKS)
  const showDeliveryShape = addPool(MAX_SHAPES)
  const showArrival = addPool(1)
  const showDeliverySpark = addPool(MAX_SPARKS)
  const showBurstShape = addPool(burst.length)
  const showStreak = addPool(BURST_STREAKS)

  const getTableWidth = () => Math.min(container.clientWidth, TABLE_WIDTH)

  const addShape = (show: typeof showLine, shape: Shape, place: DOMRect) => {
    const { x, y } = getMiddle(place)
    const first = place.width * 1.5
    // The empty middle of a circle must be wider than a long number.
    const last = Math.max(getTableWidth() * shape.width, place.width * 2.7)
    show({
      texture: looks[shape.look],
      tint: tints[shape.color],
      delay: shape.delay,
      duration: shape.duration,
      move(sprite, age) {
        const part = age / shape.duration
        const width = first + (last - first) * easeOut(part)
        sprite.position.set(x, y)
        sprite.rotation = shape.spin * easeOut(part)
        sprite.setSize(width, width * shape.aspect)
        sprite.alpha = shape.alpha * ramp(age, 0, 0.08) * (1 - part ** 1.5)
      },
    })
  }

  return {
    cast(from, to) {
      const start = getMiddle(from)
      const end = getMiddle(to)
      const way = { x: end.x - start.x, y: end.y - start.y }
      const distance = Math.hypot(way.x, way.y)
      // The line bends down and strikes a card from below, so it does not cross the cards beside it.
      const bend = (way.x < 0 ? -1 : 1) * (0.08 + Math.random() * 0.14)
      // Each part runs the whole curve, a little after the part before it.
      for (let index = 0; index < LINE_PARTS; index++) {
        const behind = index / LINE_PARTS
        const addPart = (show: typeof showLine, tint: number, thickness: number, alpha: number) =>
          show({
            texture: dot,
            tint,
            delay: behind * CAST_TRAIL,
            duration: CAST_TRAVEL,
            move(sprite, age) {
              const part = age / CAST_TRAVEL
              const side = bend * 4 * part * (1 - part)
              const turn = bend * 4 * (1 - 2 * part)
              sprite.position.set(
                start.x + way.x * part - way.y * side,
                start.y + way.y * part + way.x * side,
              )
              sprite.rotation = Math.atan2(way.y + way.x * turn, way.x - way.y * turn)
              // Long parts would reach past the ends of the line.
              const length = distance * Math.min(0.26, part * 2, (1 - part) * 2)
              sprite.setSize(Math.max(length, thickness), thickness * (1 - 0.6 * behind))
              sprite.alpha = alpha * (1 - behind ** 2)
            },
          })
        addPart(showLineGlow, tints.arcane, 44, 0.9)
        addPart(showLine, tints['gold-light'], 14, 1)
      }
      showCastLight({
        texture: dot,
        tint: tints.arcane,
        duration: CAST_TRAVEL,
        move(sprite, age) {
          const part = age / CAST_TRAVEL
          sprite.position.set(start.x, start.y)
          sprite.setSize(from.width * (1.2 + 0.6 * part), from.height * (1.6 + part))
          sprite.alpha = (1 - part) ** 1.5
        },
      })
      const starSize = 26 + to.height * 0.25
      for (const [texture, tint, size] of [
        [dot, tints.arcane, starSize * 1.8],
        [star, tints.gold, starSize],
      ] as const) {
        showCastLight({
          texture,
          tint,
          delay: CAST_TRAVEL,
          duration: CAST_BURST,
          move(sprite, age) {
            const part = age / CAST_BURST
            sprite.position.set(end.x, end.y)
            sprite.setSize(size * (0.5 + 0.5 * easeOut(part)))
            sprite.alpha = 1 - part
          },
        })
      }
      for (let index = 0; index < CAST_SPARKS; index++) {
        const angle = ((index + Math.random()) / CAST_SPARKS) * TURN
        const reach = 22 + Math.random() * 26
        const size = 14 + Math.random() * 10
        showCastSpark({
          texture: spark,
          tint: pick([tints.arcane, tints.arcane, tints.gold, tints.candle]),
          delay: CAST_TRAVEL,
          duration: CAST_BURST,
          move(sprite, age) {
            const part = age / CAST_BURST
            const spread = reach * easeOut(part)
            sprite.position.set(end.x + Math.cos(angle) * spread, end.y + Math.sin(angle) * spread)
            sprite.setSize(size * (1 - part * 0.7))
            sprite.alpha = 1 - part ** 2
          },
        })
      }
    },
    deliver(from, to, impact) {
      const { shapes, sparks, sparkColors, reach, sparkSize, arrivalSize } = deliveries[impact]
      const start = getMiddle(from)
      const end = getMiddle(to)
      // The shapes and the sparks start around the number, which stays readable.
      for (const shape of shapes) addShape(showDeliveryShape, shape, from)
      for (let index = 0; index < sparks; index++) {
        const angle = ((index + Math.random()) / sparks) * TURN
        const distance = from.height * (0.8 + Math.random() * (reach - 0.8))
        const leavesAt = 0.32 + Math.random() * 0.14
        const arrivesAt = DELIVERY_ARRIVAL - 0.08 + Math.random() * 0.22
        const bow = (Math.random() - 0.5) * 0.5
        const isStar = Math.random() < 0.3
        const size = from.height * (0.3 + Math.random() * 0.35) * sparkSize * (isStar ? 1.5 : 1)
        const getPlace = (age: number) => {
          const spread = distance * (easeOut(ramp(age, 0, 0.3)) + 0.15 * age)
          const x = start.x + Math.cos(angle) * (from.width * 0.6 + spread)
          // The table is wider than high, and the sparks must not reach the total yet.
          const y = start.y + Math.sin(angle) * (from.height * 0.7 + spread * 0.8)
          const flight = ramp(age, leavesAt, arrivesAt) ** 2
          const side = bow * 4 * flight * (1 - flight)
          const way = { x: end.x - x, y: end.y - y }
          return {
            x: x + way.x * flight - way.y * side,
            y: y + way.y * flight + way.x * side,
          }
        }
        showDeliverySpark({
          texture: isStar ? star : spark,
          tint: tints[pick(sparkColors)],
          duration: arrivesAt,
          move(sprite, age) {
            const place = getPlace(age)
            const before = getPlace(age - 0.045)
            const way = { x: place.x - before.x, y: place.y - before.y }
            sprite.position.set(place.x, place.y)
            // Fast sparks are streaks of light.
            sprite.rotation = isStar ? 0 : Math.atan2(way.y, way.x)
            // They get smaller on their way, so the value under them can be read.
            const now = size * (1 - 0.6 * ramp(age, leavesAt, arrivesAt) ** 2)
            sprite.setSize(now + (isStar ? 0 : Math.hypot(way.x, way.y)), now)
            sprite.alpha = ramp(age, 0, 0.04)
          },
        })
      }
      showArrival({
        texture: dot,
        tint: tints.gold,
        delay: DELIVERY_ARRIVAL - 0.06,
        duration: 0.5,
        move(sprite, age) {
          sprite.position.set(end.x, end.y)
          sprite.setSize(to.width * 3 * arrivalSize, to.height * 5 * arrivalSize)
          sprite.alpha = 0.8 * ramp(age, 0, 0.06) * (1 - ramp(age, 0.06, 0.5)) ** 2
        },
      })
    },
    reachTarget(total) {
      const { x, y } = getMiddle(total)
      for (const shape of burst) addShape(showBurstShape, shape, total)
      for (let index = 0; index < BURST_STREAKS; index++) {
        // The total is near the top edge, so most streaks go down, and those go the furthest.
        const aside = (Math.random() + Math.random() - 1) * 0.36 * TURN
        const angle = TURN / 4 + aside
        const reach = getTableWidth() * (0.15 + Math.random() * 0.6) * (0.6 + 0.4 * Math.cos(aside))
        const duration = BURST_DURATION * (0.6 + Math.random() * 0.4)
        const size = 14 + Math.random() * 14
        const isStar = Math.random() < 0.25
        showStreak({
          texture: isStar ? star : spark,
          tint: tints[pick(goldSparks)],
          duration,
          move(sprite, age) {
            const part = age / duration
            const spread = reach * easeOut(part)
            sprite.position.set(
              x + Math.cos(angle) * (total.width * 0.6 + spread),
              y + Math.sin(angle) * (total.height * 0.7 + spread),
            )
            sprite.rotation = isStar ? 0 : angle
            const now = size * (isStar ? 1.6 : 1) * (1 - 0.6 * part)
            sprite.setSize(now + (isStar ? 0 : reach * 0.35 * (1 - part) ** 2), now)
            sprite.alpha = 1 - part ** 3
          },
        })
      }
    },
  }
}
