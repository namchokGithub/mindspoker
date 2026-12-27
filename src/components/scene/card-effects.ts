import { Sprite, type Texture } from 'pixi.js'

import {
  DELIVERY_ARRIVAL,
  EVOLUTION_PEAK,
  type CardEffects,
} from '@/components/scene/card-effects-layer'
import {
  createContext,
  createEffectsScene,
  getTint,
  getToken,
  paintDot,
  paintSpot,
  TURN,
} from '@/components/scene/effects-scene'
import { suitPaths } from '@/components/scene/suit-paths'
import { isAnySuit } from '@/content/enhancements'

const MAX_CARDS = 5
/** Sparks start in the cells of a grid, so they come from the whole card. */
const SPARK_COLUMNS = 4
const SPARK_ROWS = 6
const SPARKS_PER_CARD = SPARK_COLUMNS * SPARK_ROWS
/** Room for the ghosts of the echoes before, which are still moving. */
const GHOST_COUNT = 16
/** Casts that can run at once. */
const MAX_CASTS = 6
/** The line of a cast is this many long parts that overlap, each with a glow. */
const LINE_PARTS = 18
const CAST_SPARKS = 7
const DELIVERY_SPARKS = 90

/** In seconds. */
const DISSOLVE_DURATION = 0.7
const EVOLUTION_DURATION = 1.1
const ECHO_DURATION = 0.45
/** The light covers the card this long before and after the peak, in case a frame comes late. */
const COVER_MARGIN = 0.1
/** The front of a cast needs this long to its target, and the end of the line leaves this much later. */
const CAST_TRAVEL = 0.2
const CAST_TRAIL = 0.22
const CAST_BURST = 0.28

/** The painted card inside its texture. The empty border holds the glow. */
const CARD_WIDTH = 160
const CARD_HEIGHT = 224
const CARD_BORDER = 32
const TEXTURE_WIDTH = CARD_WIDTH + CARD_BORDER * 2
const TEXTURE_HEIGHT = CARD_HEIGHT + CARD_BORDER * 2

/** Goes from 0 to 1 between two times. */
const ramp = (time: number, from: number, to: number) =>
  Math.min(Math.max((time - from) / (to - from), 0), 1)
const easeOut = (part: number) => 1 - (1 - part) ** 3

/** A random place in a cell of the grid, as parts of the card. */
const getSparkStart = (index: number) => ({
  x: ((index % SPARK_COLUMNS) + Math.random()) / SPARK_COLUMNS,
  y: (Math.floor(index / SPARK_COLUMNS) + Math.random()) / SPARK_ROWS,
})
const getMiddle = ({ x, y, width, height }: DOMRect) => ({ x: x + width / 2, y: y + height / 2 })
const pick = <T>(items: T[]) => items[Math.floor(Math.random() * items.length)]

/** A sprite of a pool. It shows between its two times. */
interface Particle {
  sprite: Sprite
  bornAt: number
  endsAt: number
  /** Changes the sprite for its age in seconds. */
  move(age: number): void
}

interface Birth {
  texture: Texture
  tint?: number
  /** In seconds. */
  delay?: number
  duration: number
  move(sprite: Sprite, age: number): void
}

/** A bright star with four points in a soft glow. */
function paintStar(): CanvasRenderingContext2D {
  const context = createContext(64, 64)
  paintSpot(context, 32, 32, 26, 0.7)
  context.fillStyle = 'white'
  context.beginPath()
  context.moveTo(32, 0)
  context.quadraticCurveTo(34, 30, 64, 32)
  context.quadraticCurveTo(34, 34, 32, 64)
  context.quadraticCurveTo(30, 34, 0, 32)
  context.quadraticCurveTo(30, 30, 32, 0)
  context.fill()
  return context
}

/** A sharp grain of light in a soft glow. */
function paintSpark(): CanvasRenderingContext2D {
  const context = createContext(64, 64)
  paintSpot(context, 32, 32, 32, 0.8)
  context.fillStyle = context.shadowColor = 'white'
  context.shadowBlur = 6
  context.beginPath()
  context.arc(32, 32, 9, 0, TURN)
  context.fill()
  return context
}

/** A soft ring of light that is empty inside. */
function paintRing(): CanvasRenderingContext2D {
  const context = createContext(256, 256)
  const gradient = context.createRadialGradient(128, 128, 84, 128, 128, 128)
  gradient.addColorStop(0, 'rgb(255 255 255 / 0)')
  gradient.addColorStop(0.7, 'white')
  gradient.addColorStop(1, 'rgb(255 255 255 / 0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 256, 256)
  return context
}

function createCardContext(radius: number): CanvasRenderingContext2D {
  const context = createContext(TEXTURE_WIDTH, TEXTURE_HEIGHT)
  context.translate(CARD_BORDER, CARD_BORDER)
  context.beginPath()
  context.roundRect(0, 0, CARD_WIDTH, CARD_HEIGHT, radius)
  return context
}

/** A solid card of light. */
function paintLight(): CanvasRenderingContext2D {
  const context = createCardContext(20)
  const gradient = context.createRadialGradient(80, 112, 0, 80, 112, 138)
  gradient.addColorStop(0, 'white')
  gradient.addColorStop(0.45, 'white')
  gradient.addColorStop(1, getToken('arcane'))
  context.fillStyle = gradient
  context.shadowColor = getToken('arcane')
  context.shadowBlur = CARD_BORDER
  context.fill()
  return context
}

/** A violet copy of a card, with the rank and suit in the places of `CardFace`. */
function paintGhost(rank: string, suitPath?: string): CanvasRenderingContext2D {
  const context = createCardContext(16)
  context.fillStyle = context.strokeStyle = context.shadowColor = getToken('arcane')
  context.globalAlpha = 0.45
  context.fill()
  context.globalAlpha = 1
  context.shadowBlur = 16
  context.lineWidth = 6
  context.stroke()

  // Light violet with a dark edge, so it is easy to see above the table and above other cards.
  context.shadowBlur = 0
  context.strokeStyle = getToken('card-ink')
  context.lineJoin = 'round'
  context.font = "700 48px 'Cinzel Variable', serif"
  context.textAlign = 'center'
  context.textBaseline = 'top'
  context.strokeText(rank, 36, 18)
  context.fillText(rank, 36, 18)
  if (suitPath) {
    const suit = new Path2D(suitPath)
    context.translate(72, 132)
    context.scale(67 / 24, 67 / 24)
    context.lineWidth = 2
    context.stroke(suit)
    context.fill(suit)
  }
  return context
}

/** Gives the painted card this size. The border with the glow is outside it. */
function setCardSize(sprite: Sprite, width: number, height: number) {
  sprite.setSize((width * TEXTURE_WIDTH) / CARD_WIDTH, (height * TEXTURE_HEIGHT) / CARD_HEIGHT)
}

/** Draws sparks, light, and ghosts on a transparent canvas above the cards. */
export async function createCardEffects(
  container: HTMLElement,
): Promise<CardEffects & { destroy(): void }> {
  const { stage, addTexture, start } = await createEffectsScene(container)
  const dot = addTexture(paintDot())
  const star = addTexture(paintStar())
  const light = addTexture(paintLight())
  const spark = addTexture(paintSpark())
  const ring = addTexture(paintRing())
  const ghosts = new Map<string, Texture>()
  const [gold, goldLight, crimson, arcane, candle] = [
    'gold',
    'gold-light',
    'crimson',
    'arcane',
    'candle',
  ].map(getTint)

  const particles: Particle[] = []
  let time = 0
  let busyUntil = 0

  /** Returns a function that shows the next sprite of the pool. */
  const addPool = (count: number) => {
    const pool = Array.from({ length: count }, (): Particle => {
      const sprite = new Sprite({ anchor: 0.5, visible: false })
      return { sprite: stage.addChild(sprite), bornAt: 0, endsAt: 0, move: () => {} }
    })
    particles.push(...pool)
    let next = 0
    return ({ texture, tint = 0xffffff, delay = 0, duration, move }: Birth) => {
      // Time stands still on a hidden page, so its effects would all play when it comes back.
      if (document.hidden) return
      const particle = pool[next]
      next = (next + 1) % count
      const { sprite } = particle
      sprite.texture = texture
      sprite.tint = tint
      particle.bornAt = time + delay
      particle.endsAt = particle.bornAt + duration
      particle.move = (age) => move(sprite, age)
      busyUntil = Math.max(busyUntil, particle.endsAt)
    }
  }
  // Later pools are in front. Sparks that add their color to the light would all be white.
  const showGlow = addPool(MAX_CARDS)
  const showLight = addPool(MAX_CARDS)
  const showGhost = addPool(GHOST_COUNT)
  const showSpark = addPool(MAX_CARDS * SPARKS_PER_CARD)
  const showLineGlow = addPool(MAX_CASTS * LINE_PARTS)
  const showLine = addPool(MAX_CASTS * LINE_PARTS)
  const showCastLight = addPool(MAX_CASTS * 3)
  const showCastSpark = addPool(MAX_CASTS * CAST_SPARKS)
  const showDeliveryLight = addPool(2)
  const showDeliverySpark = addPool(DELIVERY_SPARKS)

  const destroy = start({
    resize() {},
    draw(now) {
      time = now
      for (const { sprite, bornAt, endsAt, move } of particles) {
        sprite.visible = time >= bornAt && time < endsAt
        if (sprite.visible) move(time - bornAt)
      }
    },
    isLively: () => true,
    isIdle: () => time >= busyUntil,
  })

  return {
    dissolve(places) {
      for (const { x, y, width, height } of places) {
        for (let index = 0; index < SPARKS_PER_CARD; index++) {
          const from = getSparkStart(index)
          const delay = Math.random() * 0.15
          const duration = (DISSOLVE_DURATION - delay) * (0.7 + Math.random() * 0.3)
          const rise = height * (0.3 + Math.random() * 0.6)
          const swirl = width * (0.06 + Math.random() * 0.12)
          const phase = Math.random() * TURN
          const size = width * (0.12 + Math.random() * 0.16)
          const isStar = Math.random() < 0.4
          showSpark({
            texture: isStar ? star : dot,
            tint: pick([gold, gold, gold, goldLight, crimson, crimson, crimson, arcane]),
            delay,
            duration,
            move(sprite, age) {
              const part = age / duration
              const angle = phase + part * TURN * 0.8
              sprite.position.set(
                x + from.x * width + (Math.cos(angle) - Math.cos(phase)) * swirl,
                y +
                  from.y * height -
                  rise * part ** 1.4 +
                  (Math.sin(angle) - Math.sin(phase)) * swirl * 0.5,
              )
              sprite.setSize(size * (isStar ? 1.5 : 1) * (1 - part ** 2 * 0.8))
              sprite.alpha = ramp(part, 0, 0.15) * (1 - part ** 3)
            },
          })
        }
      }
    },
    evolve(places) {
      for (const { x, y, width, height } of places) {
        const middleX = x + width / 2
        const middleY = y + height / 2
        showGlow({
          texture: dot,
          tint: arcane,
          duration: EVOLUTION_DURATION,
          move(sprite, age) {
            const growth = easeOut(ramp(age, 0, EVOLUTION_PEAK))
            sprite.position.set(middleX, middleY)
            sprite.setSize(width * (1.2 + growth * 2.4), height * (1.2 + growth * 1.6))
            sprite.alpha = 0.9 * growth * (1 - ramp(age, EVOLUTION_PEAK, EVOLUTION_DURATION)) ** 1.5
          },
        })
        showLight({
          texture: light,
          duration: EVOLUTION_DURATION,
          move(sprite, age) {
            const rise = ramp(age, 0.05, EVOLUTION_PEAK - COVER_MARGIN)
            const fall = ramp(age, EVOLUTION_PEAK + COVER_MARGIN, 0.85)
            const scale = 1 + 0.05 * rise + 0.12 * easeOut(fall)
            sprite.position.set(middleX, middleY)
            setCardSize(sprite, width * scale, height * scale)
            sprite.alpha = rise ** 2 * (1 - fall) ** 2
          },
        })
        for (let index = 0; index < SPARKS_PER_CARD; index++) {
          const from = getSparkStart(index)
          const delay = EVOLUTION_PEAK + COVER_MARGIN * Math.random()
          const duration = (EVOLUTION_DURATION - delay) * (0.6 + Math.random() * 0.4)
          const reach = 0.5 + Math.random() * 0.9
          const size = width * (0.12 + Math.random() * 0.16)
          const isStar = Math.random() < 0.5
          showSpark({
            texture: isStar ? star : dot,
            tint: pick([arcane, arcane, gold, goldLight]),
            delay,
            duration,
            move(sprite, age) {
              const part = age / duration
              const spread = 1 + reach * easeOut(part)
              sprite.position.set(
                middleX + (from.x - 0.5) * width * spread * 1.2,
                middleY + (from.y - 0.5) * height * spread,
              )
              sprite.setSize(size * (isStar ? 1.5 : 1) * (1 - part * 0.8))
              sprite.alpha = 1 - part ** 2
            },
          })
        }
      }
    },
    echo({ x, y, width, height }, card) {
      const look = isAnySuit(card) ? card.rank : `${card.rank} ${card.suit}`
      let texture = ghosts.get(look)
      if (!texture) {
        texture = addTexture(
          paintGhost(card.rank, isAnySuit(card) ? undefined : suitPaths[card.suit]),
        )
        ghosts.set(look, texture)
      }
      for (const side of [-1, 1]) {
        showGhost({
          texture,
          duration: ECHO_DURATION,
          move(sprite, age) {
            const part = age / ECHO_DURATION
            const scale = 1 + 0.15 * part
            sprite.position.set(x + width / 2 + side * width * 0.65 * easeOut(part), y + height / 2)
            setCardSize(sprite, width * scale, height * scale)
            sprite.alpha = 0.85 * (1 - part)
          },
        })
      }
    },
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
        addPart(showLineGlow, arcane, 44, 0.9)
        addPart(showLine, goldLight, 14, 1)
      }
      showCastLight({
        texture: dot,
        tint: arcane,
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
        [dot, arcane, starSize * 1.8],
        [star, gold, starSize],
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
          tint: pick([arcane, arcane, gold, candle]),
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
    deliver(from, to) {
      const start = getMiddle(from)
      const end = getMiddle(to)
      // The ring and the sparks start around the number, which stays readable.
      showDeliveryLight({
        texture: ring,
        tint: gold,
        duration: 0.4,
        move(sprite, age) {
          const growth = easeOut(age / 0.4)
          sprite.position.set(start.x, start.y)
          sprite.setSize(
            from.width * 1.5 + from.height * 6 * growth,
            from.height * (2 + 5 * growth),
          )
          sprite.alpha = 0.7 * (1 - age / 0.4) ** 1.5
        },
      })
      for (let index = 0; index < DELIVERY_SPARKS; index++) {
        const angle = ((index + Math.random()) / DELIVERY_SPARKS) * TURN
        const reach = from.height * (0.8 + Math.random() * 3)
        const leavesAt = 0.32 + Math.random() * 0.14
        const arrivesAt = DELIVERY_ARRIVAL - 0.08 + Math.random() * 0.22
        const bow = (Math.random() - 0.5) * 0.5
        const isStar = Math.random() < 0.3
        const size = from.height * (0.3 + Math.random() * 0.35) * (isStar ? 1.5 : 1)
        const getPlace = (age: number) => {
          const spread = reach * (easeOut(ramp(age, 0, 0.3)) + 0.15 * age)
          const x = start.x + Math.cos(angle) * (from.width * 0.6 + spread)
          const y = start.y + Math.sin(angle) * (from.height * 0.7 + spread)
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
          tint: pick([
            gold,
            gold,
            gold,
            gold,
            goldLight,
            goldLight,
            goldLight,
            candle,
            candle,
            crimson,
          ]),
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
      showDeliveryLight({
        texture: dot,
        tint: gold,
        delay: DELIVERY_ARRIVAL - 0.06,
        duration: 0.5,
        move(sprite, age) {
          sprite.position.set(end.x, end.y)
          sprite.setSize(to.width * 3, to.height * 5)
          sprite.alpha = 0.8 * ramp(age, 0, 0.06) * (1 - ramp(age, 0.06, 0.5)) ** 2
        },
      })
    },
    destroy,
  }
}
