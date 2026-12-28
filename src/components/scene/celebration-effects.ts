import type { Sprite, Texture } from 'pixi.js'

import type { Celebration } from '@/components/scene/celebration-layer'
import {
  createContext,
  createEffectsScene,
  getTint,
  getToken,
  loop,
  paintDot,
  paintSpot,
  TURN,
} from '@/components/scene/effects-scene'
import { paintSuitBand } from '@/components/scene/suit-band'
import { createParticles, easeOut, paintStar, pick, ramp } from '@/components/scene/particles'
import { suitPaths } from '@/components/scene/suit-paths'

/** Neighbors in a row with these steps are far from each other, so pieces cover the width evenly. */
const GOLDEN_RATIO = 0.618

interface Shower {
  /** On a large screen. */
  pieces: number
  /** In seconds. New pieces stop at the first time, and all are gone at the second. */
  stopsAt: number
  endsAt: number
}

interface Firework {
  /** When it bursts, in seconds. */
  at: number
  /** Parts of the width and height of the screen. */
  x: number
  y: number
  /** On a screen that is higher than wide, where the text leaves room only above and below it. */
  tallY: number
  /** Names of theme tokens. */
  color: string
  innerColor: string
}

const showers: Record<Celebration, Shower> = {
  round: { pieces: 140, stopsAt: 1.6, endsAt: 3.5 },
  run: { pieces: 150, stopsAt: 3.6, endsAt: 5.8 },
}

/** Beside and above the text, and never two at once. */
const fireworks: Firework[] = [
  { at: 0.55, x: 0.16, y: 0.3, tallY: 0.14, color: 'gold', innerColor: 'gold-light' },
  { at: 1.35, x: 0.84, y: 0.26, tallY: 0.17, color: 'crimson', innerColor: 'candle' },
  { at: 2.2, x: 0.2, y: 0.66, tallY: 0.85, color: 'arcane', innerColor: 'gold-light' },
  { at: 3.1, x: 0.8, y: 0.6, tallY: 0.82, color: 'gold', innerColor: 'arcane' },
]
const FIREWORK_SPARKS = 34
const FIREWORK_SUITS = 10

/** In seconds. */
const RISE_DURATION = 0.55
const BURST_DURATION = 2
const RAYS_DURATION = 6

/** Close to the size on the screen, because much smaller drawings get rough edges. */
const PIECE_SIZE = 48

function paintCoin(): CanvasRenderingContext2D {
  const context = createContext(PIECE_SIZE, PIECE_SIZE)
  const [gold, light, deep] = ['gold', 'gold-light', 'gold-deep'].map(getToken)
  const middle = PIECE_SIZE / 2
  const fillCircle = (radius: number, color: string | CanvasGradient) => {
    context.fillStyle = color
    context.beginPath()
    context.arc(middle, middle, radius, 0, TURN)
    context.fill()
  }
  const shine = context.createLinearGradient(9, 4, 39, 44)
  shine.addColorStop(0, light)
  shine.addColorStop(0.55, gold)
  shine.addColorStop(1, deep)
  fillCircle(23, shine)
  fillCircle(19, deep)
  fillCircle(18, gold)
  context.translate(middle - 12, middle - 12)
  context.fillStyle = deep
  context.fill(new Path2D(suitPaths.spades))
  return context
}

/** A thin leaf of gold. */
function paintFlake(): CanvasRenderingContext2D {
  const context = createContext(32, 48)
  const shine = context.createLinearGradient(0, 0, 32, 48)
  shine.addColorStop(0, getToken('gold'))
  shine.addColorStop(0.45, getToken('gold-light'))
  shine.addColorStop(1, getToken('gold'))
  context.fillStyle = shine
  context.beginPath()
  context.moveTo(16, 1)
  context.quadraticCurveTo(36, 22, 16, 47)
  context.quadraticCurveTo(-4, 22, 16, 1)
  context.fill()
  return context
}

/** A suit with a light edge, so dark colors also show on a dark page. */
function paintSuit(path: string, color: string): CanvasRenderingContext2D {
  const context = createContext(PIECE_SIZE, PIECE_SIZE)
  const suit = new Path2D(path)
  context.translate(3, 3)
  context.scale((PIECE_SIZE - 6) / 24, (PIECE_SIZE - 6) / 24)
  context.fillStyle = getToken(color)
  context.strokeStyle = getToken('gold-light')
  context.lineWidth = 1.6
  context.lineJoin = 'round'
  context.stroke(suit)
  context.fill(suit)
  return context
}

/** A streak of light with its bright head on the right. */
function paintStreak(): CanvasRenderingContext2D {
  const context = createContext(128, 24)
  const gradient = context.createLinearGradient(0, 0, 118, 0)
  gradient.addColorStop(0, 'rgb(255 255 255 / 0)')
  gradient.addColorStop(1, 'rgb(255 255 255 / 0.9)')
  context.fillStyle = gradient
  context.beginPath()
  context.moveTo(0, 12)
  context.quadraticCurveTo(90, 7, 116, 6)
  context.arc(116, 12, 6, -TURN / 4, TURN / 4)
  context.quadraticCurveTo(90, 17, 0, 12)
  context.fill()
  paintSpot(context, 116, 12, 12, 1)
  return context
}

/** Rays around an empty middle, where the title is. */
function paintRays(): CanvasRenderingContext2D {
  const context = createContext(512, 512)
  const gradient = context.createRadialGradient(256, 256, 0, 256, 256, 256)
  gradient.addColorStop(0, 'rgb(255 255 255 / 0)')
  gradient.addColorStop(0.2, 'rgb(255 255 255 / 0.04)')
  gradient.addColorStop(0.45, 'rgb(255 255 255 / 0.09)')
  gradient.addColorStop(1, 'rgb(255 255 255 / 0)')
  context.fillStyle = gradient
  const rays = 14
  for (let index = 0; index < rays; index++) {
    const angle = (index / rays) * TURN
    // Wedges inside each other give a ray soft sides.
    for (let layer = 1; layer <= 14; layer++) {
      const halfWidth = ((layer / 14) * (index % 2 ? 0.24 : 0.4) * TURN) / rays
      context.beginPath()
      context.moveTo(256, 256)
      context.arc(256, 256, 256, angle - halfWidth, angle + halfWidth)
      context.fill()
    }
  }
  return context
}

/** Turns a flat piece around its own middle. It is darker while its side faces the player. */
function flip(sprite: Sprite, width: number, height: number, angle: number) {
  const facing = Math.abs(Math.cos(angle))
  sprite.setSize(width * Math.max(facing, 0.1), height)
  sprite.tint = Math.round(255 * (0.55 + 0.45 * facing)) * 0x010101
}

/** Plays a celebration once on a transparent canvas, and then draws nothing. */
export async function createCelebration(
  container: HTMLElement,
  celebration: Celebration,
): Promise<{ destroy(): void }> {
  const { stage, addTexture, start } = await createEffectsScene(container)
  const dot = addTexture(paintDot())
  const star = addTexture(paintStar())
  const streak = addTexture(paintStreak())
  const coin = addTexture(paintCoin())
  const flake = addTexture(paintFlake())
  const suits = [
    paintSuit(suitPaths.spades, 'gold'),
    paintSuit(suitPaths.hearts, 'crimson'),
    paintSuit(suitPaths.clubs, 'gold'),
    paintSuit(suitPaths.diamonds, 'crimson'),
  ].map((context) => addTexture(context))
  const [gold, goldLight, candle] = ['gold', 'gold-light', 'candle'].map(getTint)

  // Everything is placed by the current size, so it stays on the screen when that changes.
  let width = container.clientWidth
  let height = container.clientHeight
  /** Smaller screens get fewer and smaller pieces. */
  const scale = Math.min(Math.max(Math.sqrt((width * height) / (1280 * 720)), 0.7), 1.3)
  const getCount = (count: number) => Math.round(count * Math.min(scale, 1))

  const { addPool, draw, isIdle } = createParticles(stage)

  const addShower = ({ pieces, stopsAt, endsAt }: Shower) => {
    const count = getCount(pieces)
    const showGlow = addPool(1)
    const showPiece = addPool(count)
    showGlow({
      texture: dot,
      tint: gold,
      duration: stopsAt + 0.8,
      move(sprite, age) {
        sprite.position.set(width / 2, 0)
        sprite.setSize(width * 1.5, height * 0.6)
        sprite.alpha = 0.7 * ramp(age, 0, 0.25) * (1 - ramp(age, 0.25, stopsAt + 0.8))
      },
    })
    for (let index = 0; index < count; index++) {
      const across = loop(index * GOLDEN_RATIO + Math.random() * 0.04)
      // More of them come at the start.
      const delay = stopsAt * ((index + Math.random()) / count) ** 1.4
      const duration = (endsAt - stopsAt) * (0.75 + Math.random() * 0.25)
      const nearness = Math.random()
      const size = (14 + nearness ** 1.5 * 22) * scale
      const reach = 0.85 + Math.random() * 0.4
      const sway = (8 + Math.random() * 22) * scale
      const phase = Math.random() * TURN
      const spin = (Math.random() < 0.5 ? -1 : 1) * (4 + Math.random() * 5)
      const tilt = (Math.random() - 0.5) * 1.2
      const place = (sprite: Sprite, age: number) => {
        const part = age / duration
        const way = 0.75 * part + 0.25 * part ** 2
        sprite.position.set(
          across * width + Math.sin(phase + age * 2.6) * sway,
          -30 + (height * reach + 60) * way,
        )
        sprite.alpha = (0.6 + 0.4 * nearness) * (1 - ramp(part, 0.75, 1))
      }

      const kind = index % 10
      if (kind < 4) {
        const isStar = kind === 0
        const tint = pick([gold, goldLight])
        showPiece({
          texture: isStar ? star : streak,
          tint,
          delay,
          duration,
          move(sprite, age) {
            place(sprite, age)
            sprite.rotation = isStar ? 0 : TURN / 4
            if (isStar) sprite.setSize(size * 1.7)
            else sprite.setSize(size * 4, size * 0.5)
          },
        })
      } else {
        const texture: Texture = kind < 6 ? coin : kind < 8 ? flake : pick(suits)
        const pieceWidth = texture === flake ? size * 0.6 : size
        showPiece({
          texture,
          delay,
          duration,
          move(sprite, age) {
            place(sprite, age)
            sprite.rotation = tilt + age * tilt
            flip(sprite, pieceWidth, size, phase + age * spin)
          },
        })
      }
    }
  }

  const addFireworks = () => {
    const sparkCount = getCount(FIREWORK_SPARKS)
    const suitCount = getCount(FIREWORK_SUITS)
    const showGlow = addPool(fireworks.length)
    const showSpark = addPool(fireworks.length * (sparkCount + 1))
    const showSuit = addPool(fireworks.length * suitCount)
    const getRadius = () => Math.min(width, height) * 0.4

    for (const { at, x, y, tallY, color, innerColor } of fireworks) {
      const getMiddleY = () => (height > width ? tallY : y) * height
      const tint = getTint(color)
      const innerTint = getTint(innerColor)
      const lean = (0.5 - x) * 0.12
      showSpark({
        texture: streak,
        tint: goldLight,
        delay: at - RISE_DURATION,
        duration: RISE_DURATION,
        move(sprite, age) {
          const part = age / RISE_DURATION
          const left = 1 - easeOut(part)
          const way = { x: -lean * width, y: getMiddleY() - height * 1.05 }
          sprite.position.set(x * width - way.x * left, getMiddleY() - way.y * left)
          sprite.rotation = Math.atan2(way.y, way.x)
          sprite.setSize(height * 0.22 * (1 - part) + 10, 7 * scale)
          sprite.alpha = ramp(part, 0, 0.1) * (1 - ramp(part, 0.8, 1))
        },
      })
      showGlow({
        texture: dot,
        tint,
        delay: at,
        duration: 1.3,
        move(sprite, age) {
          sprite.blendMode = 'add'
          sprite.position.set(x * width, getMiddleY())
          sprite.setSize(getRadius() * (2 + 1.4 * easeOut(age / 1.3)))
          sprite.alpha = 0.9 * ramp(age, 0, 0.12) * (1 - ramp(age, 0.12, 1.3)) ** 1.5
        },
      })
      /** The way of one piece of the burst. It slows down and then falls. */
      const createFlight = (angle: number, reach: number) => (age: number) => {
        const radius = getRadius()
        const spread = radius * reach * (1 - Math.exp(-3.2 * age))
        return {
          x: x * width + Math.cos(angle) * spread,
          y: getMiddleY() + Math.sin(angle) * spread + radius * 0.17 * age ** 2,
        }
      }
      for (let index = 0; index < sparkCount; index++) {
        const isInner = index % 3 === 0
        const getPlace = createFlight(
          ((index + Math.random() * 0.5) / sparkCount) * TURN,
          isInner ? 0.6 + Math.random() * 0.1 : 0.95 + Math.random() * 0.15,
        )
        const duration = BURST_DURATION * (0.75 + Math.random() * 0.25)
        showSpark({
          texture: streak,
          tint: isInner ? innerTint : tint,
          delay: at,
          duration,
          move(sprite, age) {
            const place = getPlace(age)
            const before = getPlace(Math.max(age - 0.25, 0))
            const way = { x: place.x - before.x, y: place.y - before.y }
            const length = Math.hypot(way.x, way.y)
            // Slow sparks are thin, or they would look like wedges.
            const thickness = Math.min(4 * scale + length * 0.12, 14 * scale)
            sprite.blendMode = 'add'
            // The head of the streak is in front, so its middle is behind the place.
            sprite.position.set(place.x - way.x / 2, place.y - way.y / 2)
            sprite.rotation = Math.atan2(way.y, way.x)
            sprite.setSize(Math.max(length, thickness), thickness)
            sprite.alpha = ramp(age, 0, 0.06) * (1 - ramp(age, duration * 0.5, duration))
          },
        })
      }
      for (let index = 0; index < suitCount; index++) {
        const getPlace = createFlight((index / suitCount) * TURN, 0.35 + Math.random() * 0.45)
        const spin = 2 + Math.random() * 3
        const size = (22 + Math.random() * 10) * scale
        showSuit({
          texture: suits[index % suits.length],
          delay: at,
          duration: BURST_DURATION,
          move(sprite, age) {
            const place = getPlace(age)
            sprite.position.set(place.x, place.y)
            flip(sprite, size, size, age * spin)
            sprite.alpha = ramp(age, 0, 0.15) * (1 - ramp(age, 1.1, BURST_DURATION))
          },
        })
      }
    }
  }

  const addRays = () => {
    const rays = addTexture(paintRays())
    const band = addTexture(paintSuitBand())
    const showRays = addPool(3)
    for (const [texture, size, turn, alpha] of [
      [rays, 1.9, 0.09, 0.8],
      [rays, 1.5, -0.06, 0.6],
      [band, 0.62, 0.12, 0.4],
    ] as const) {
      showRays({
        texture,
        tint: candle,
        duration: RAYS_DURATION,
        move(sprite, age) {
          const growth = easeOut(ramp(age, 0, 1.2))
          // Behind the crown above the title, whose text is in the middle of the page.
          sprite.position.set(width / 2, height / 2 - Math.min(height * 0.29, 150))
          sprite.setSize(Math.min(height, width * 1.2) * size * (0.8 + 0.2 * growth))
          sprite.rotation = age * turn
          sprite.alpha = alpha * growth * (1 - ramp(age, 4.2, RAYS_DURATION))
        },
      })
    }
  }

  // Later pieces are in front.
  if (celebration === 'run') addRays()
  addShower(showers[celebration])
  if (celebration === 'run') addFireworks()

  const destroy = start({
    resize(newWidth, newHeight) {
      width = newWidth
      height = newHeight
    },
    draw,
    isLively: () => true,
    isIdle,
  })
  // The slow fade of a new canvas would hide the start.
  container.querySelector('canvas')!.style.animation = 'none'

  return { destroy }
}
