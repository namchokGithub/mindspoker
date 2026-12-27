import { Sprite, type Texture } from 'pixi.js'

import {
  createContext,
  createEffectsScene,
  fade,
  getTint,
  loop,
  paintDot,
  paintFog,
  TURN,
  wave,
} from '@/components/scene/effects-scene'
import { createMagicCircle, paintStarSeal, paintSuitBand } from '@/components/scene/magic-circle'
import { createTableEnergy } from '@/components/scene/table-energy'
import type { TableBurst } from '@/components/scene/table-effects-layer'

const MIST_COUNT = 4
const DUST_COUNT = 44
/** The parts of both trails of light on the edge. */
const ENERGY_COUNT = 112
/** The pools hold one large burst and the small ones just before it. Newer bursts take the oldest. */
const SPARK_COUNT = 64
const RING_COUNT = 4

interface BurstStyle {
  /** In seconds. */
  duration: number
  sparks: number
  /** Names of theme tokens. */
  colors: string[]
  /** How far the ring and the fastest sparks go. 1 is the edge of the visible table. */
  reach: number
  /** The length of a new spark in pixels on a table that is 300 pixels high. */
  length: number
  ringAlpha: number
}

const bursts: Record<TableBurst['size'], BurstStyle> = {
  small: {
    duration: 0.36,
    sparks: 10,
    colors: ['gold', 'gold-light'],
    reach: 0.8,
    length: 26,
    ringAlpha: 0.4,
  },
  large: {
    duration: 1,
    sparks: 44,
    colors: ['gold', 'crimson', 'gold-light'],
    reach: 0.95,
    length: 48,
    ringAlpha: 0.7,
  },
}

/** Sparks start this far from the middle, beside the score, so they do not cross it. */
const SPARK_START = 0.5
/** They fly to the left and right, at most this far up or down. */
const SPARK_SPREAD = TURN * 0.11

/** A spark or a ring of a pool. It is hidden when its burst is over. */
interface Particle {
  sprite: Sprite
  style: BurstStyle
  bornAt: number
  angle: number
  /** Random from 0 to 1. */
  speed: number
}

/** Bright at its left and right, because its top and bottom pass behind cards and text. */
function paintRing(): CanvasRenderingContext2D {
  const context = createContext(512, 512)
  const gradient = context.createLinearGradient(0, 0, 512, 0)
  gradient.addColorStop(0, 'white')
  gradient.addColorStop(0.3, 'rgb(255 255 255 / 0.12)')
  gradient.addColorStop(0.7, 'rgb(255 255 255 / 0.12)')
  gradient.addColorStop(1, 'white')
  context.strokeStyle = gradient
  // A thin bright line inside a wide faint one.
  for (const [lineWidth, alpha] of [
    [30, 0.08],
    [14, 0.16],
    [4, 0.8],
  ]) {
    context.globalAlpha = alpha
    context.lineWidth = lineWidth
    context.beginPath()
    context.arc(256, 256, 240, 0, TURN)
    context.stroke()
  }
  return context
}

/** A thin streak, brightest near its front end on the right. */
function paintStreak(): CanvasRenderingContext2D {
  const context = createContext(96, 12)
  const gradient = context.createLinearGradient(0, 0, 96, 0)
  gradient.addColorStop(0, 'rgb(255 255 255 / 0)')
  gradient.addColorStop(0.75, 'white')
  gradient.addColorStop(1, 'rgb(255 255 255 / 0.5)')
  context.fillStyle = gradient
  context.beginPath()
  context.moveTo(0, 6)
  context.quadraticCurveTo(72, 0, 95, 6)
  context.quadraticCurveTo(72, 12, 0, 6)
  context.fill()
  return context
}

export interface TableEffects {
  burst(size: TableBurst['size']): void
  /** Sends light around the edge of the table. */
  flow(): void
  /** Shows a magic circle under the cards. Null lets it fade. */
  awaken(cards: HTMLElement | null): void
  destroy(): void
}

/**
 * Draws faint mist, golden dust, a magic circle, light on the edge, and bursts of sparks on a
 * transparent canvas inside the container, which has the shape of the table and cuts off the rest. A
 * table in the middle of a narrow screen can be wider than the screen. Then sparks and dust use the
 * part that shows.
 */
export async function createTableEffects(container: HTMLElement): Promise<TableEffects> {
  const { stage, addTexture, start } = await createEffectsScene(container)
  const dot = addTexture(paintDot())
  const fog = addTexture(paintFog())
  const ring = addTexture(paintRing())
  const streak = addTexture(paintStreak())
  const tints = new Map(
    ['arcane', 'gold', 'gold-light', 'crimson'].map((name) => [name, getTint(name)]),
  )

  const addSprites = (count: number, texture = dot) =>
    Array.from({ length: count }, () => {
      const sprite = new Sprite({ texture, anchor: 0.5, blendMode: 'add', visible: false })
      return stage.addChild(sprite)
    })
  const addMotes = (count: number, tint: string, texture = dot) =>
    addSprites(count, texture).map((sprite) => {
      sprite.tint = tints.get(tint)!
      sprite.visible = true
      return { sprite, a: Math.random(), b: Math.random(), c: Math.random() }
    })
  const addPool = (count: number, texture: Texture): Particle[] =>
    addSprites(count, texture).map((sprite) => ({
      sprite,
      style: bursts.small,
      bornAt: -Infinity,
      angle: 0,
      speed: 0,
    }))

  const mist = addMotes(MIST_COUNT, 'arcane', fog)
  const [glow, band, seal] = [
    addSprites(1)[0],
    addSprites(1, addTexture(paintSuitBand()))[0],
    addSprites(1, addTexture(paintStarSeal()))[0],
  ]
  for (const sprite of [glow, band]) sprite.tint = tints.get('arcane')!
  seal.tint = tints.get('gold')!
  const magicCircle = createMagicCircle(stage, { glow, band, seal })
  const dust = [...addMotes(DUST_COUNT / 2, 'gold'), ...addMotes(DUST_COUNT / 2, 'gold-light')]
  const energySprites = addSprites(ENERGY_COUNT)
  // The wide glow is every other part.
  energySprites.forEach((sprite, index) => {
    sprite.tint = tints.get(index % 2 ? 'gold' : 'gold-light')!
  })
  const energy = createTableEnergy(energySprites)
  const rings = addPool(RING_COUNT, ring)
  const sparks = addPool(SPARK_COUNT, streak)
  let nextRing = 0
  let nextSpark = 0

  let halfWidth = container.clientWidth / 2
  let halfHeight = container.clientHeight / 2
  let time = 0
  let livelyUntil = 0

  const draw = (now: number) => {
    time = now
    const halfVisible = Math.min(halfWidth, window.innerWidth / 2)
    mist.forEach(({ sprite, a, b, c }, index) => {
      const angle = (index / MIST_COUNT + a * 0.2 + time * (0.006 + b * 0.006)) * TURN
      sprite.position.set(
        halfWidth * (1 + Math.cos(angle) * 0.4),
        halfHeight * (1 + Math.sin(angle) * 0.3),
      )
      sprite.setSize(halfWidth * 1.1, halfHeight * 1.3)
      sprite.alpha = 0.055 * (0.5 + 0.5 * wave(time * 0.05 + c))
    })
    dust.forEach(({ sprite, a, b, c }) => {
      // Drifts up and to one side, and comes back at the other end of the table.
      const x = loop(a + time * (c - 0.5) * 0.014) * 2 - 1 + Math.sin(time * 0.25 + b * TURN) * 0.03
      const part = loop(b + time * (0.008 + c * 0.012))
      sprite.position.set(halfWidth + x * halfVisible, halfHeight * 2 * (1 - part))
      sprite.setSize(3 + a * b * 9)
      // Fainter in the middle, where the text is.
      const clearance = 0.35 + 0.65 * Math.min(Math.abs(x) * 1.6, 1)
      sprite.alpha = 0.9 * clearance * fade(part) * (0.3 + 0.7 * wave(time * (0.1 + c * 0.15) + a))
    })
    magicCircle.draw(time)
    energy.draw(time)
    for (const { sprite, style, bornAt } of rings) {
      const part = (time - bornAt) / style.duration
      sprite.visible = part < 1
      if (!sprite.visible) continue
      const reach = style.reach * (0.5 + 0.5 * (1 - (1 - part) ** 3))
      sprite.position.set(halfWidth, halfHeight)
      sprite.setSize(halfVisible * 2 * reach, halfHeight * 2 * reach)
      sprite.alpha = style.ringAlpha * (1 - part) ** 1.5
    }
    for (const { sprite, style, bornAt, angle, speed } of sparks) {
      const part = (time - bornAt) / (style.duration * (0.6 + speed * 0.4))
      sprite.visible = part < 1
      if (!sprite.visible) continue
      // Fast at first, then the sparks slow down, shrink, and fade.
      const distance =
        SPARK_START + (style.reach - SPARK_START) * (0.35 + speed * 0.65) * (1 - (1 - part) ** 3)
      const x = Math.cos(angle) * distance * halfVisible
      const y = Math.sin(angle) * distance * halfHeight
      sprite.position.set(halfWidth + x, halfHeight + y)
      sprite.rotation = Math.atan2(y, x)
      const scale = Math.max(halfHeight / 150, 0.7)
      sprite.setSize(style.length * scale * (0.2 + 0.8 * (1 - part) ** 2), 7 * scale)
      sprite.alpha = 1 - part ** 2
    }
  }

  const destroy = start({
    resize(width, height) {
      halfWidth = width / 2
      halfHeight = height / 2
      energy.resize(container, width, height)
      magicCircle.place(container)
    },
    draw,
    isLively: () => time < livelyUntil,
  })

  const revive = (particle: Particle, style: BurstStyle, color: string) => {
    particle.sprite.tint = tints.get(color)!
    particle.style = style
    particle.bornAt = time
  }

  const stayLively = (duration: number) => {
    livelyUntil = Math.max(livelyUntil, time + duration)
  }

  return {
    flow() {
      if (document.hidden) return
      energy.start(time)
      stayLively(energy.duration)
    },
    awaken(cards) {
      magicCircle.awaken(container, cards, time)
      stayLively(magicCircle.duration)
    },
    burst(size) {
      // Time stands still on a hidden page, so its bursts would all play when it comes back.
      if (document.hidden) return
      const style = bursts[size]
      revive(rings[nextRing], style, 'gold-light')
      nextRing = (nextRing + 1) % RING_COUNT
      for (let index = 0; index < style.sparks; index++) {
        const spark = sparks[nextSpark]
        nextSpark = (nextSpark + 1) % SPARK_COUNT
        revive(spark, style, style.colors[(index >> 1) % style.colors.length])
        // The two sides take turns, so each gets every color.
        const side = index % 2 ? TURN / 2 : 0
        spark.angle = side + (Math.random() * 2 - 1) * SPARK_SPREAD
        spark.speed = Math.random()
      }
      stayLively(style.duration)
    },
    destroy,
  }
}
