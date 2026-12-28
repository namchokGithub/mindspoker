import { Sprite, type Texture } from 'pixi.js'

import { FLIGHT_DURATION } from '@/components/cards/card-flight'
import {
  getIndexRank,
  INDEX_SUIT,
  CARD_WIDTH as LAYOUT_WIDTH,
} from '@/components/cards/card-layout'
import { EVOLUTION_PEAK, type CardEffects } from '@/components/scene/card-effects-layer'
import {
  createContext,
  createEffectsScene,
  getTint,
  getToken,
  paintDot,
  TURN,
} from '@/components/scene/effects-scene'
import {
  createParticles,
  easeOut,
  getMiddle,
  paintStar,
  pick,
  ramp,
} from '@/components/scene/particles'
import { createScoreEffects } from '@/components/scene/score-effects'
import { suitPaths } from '@/components/scene/suit-paths'
import { isAnySuit } from '@/content/enhancements'
import type { Rank } from '@/engine'

const MAX_CARDS = 5
/** Sparks start in the cells of a grid, so they come from the whole card. */
const SPARK_COLUMNS = 4
const SPARK_ROWS = 6
const SPARKS_PER_CARD = SPARK_COLUMNS * SPARK_ROWS
/** Falling stars of each card on its way, and room for a full hand that comes in two parts. */
const TRAIL_STARS = 10
const TRAIL_COUNT = TRAIL_STARS * 16
/** Room for the ghosts of the echoes before, which are still moving. */
const GHOST_COUNT = 16

/** In seconds. */
const DISSOLVE_DURATION = 0.7
const EVOLUTION_DURATION = 1.1
const ECHO_DURATION = 0.45
/** The light covers the card this long before and after the peak, in case a frame comes late. */
const COVER_MARGIN = 0.1

/** The painted card inside its texture. The empty border holds the glow. */
const CARD_WIDTH = 160
const CARD_HEIGHT = 224
const CARD_BORDER = 32
const TEXTURE_WIDTH = CARD_WIDTH + CARD_BORDER * 2
const TEXTURE_HEIGHT = CARD_HEIGHT + CARD_BORDER * 2

/** A random place in a cell of the grid, as parts of the card. */
const getSparkStart = (index: number) => ({
  x: ((index % SPARK_COLUMNS) + Math.random()) / SPARK_COLUMNS,
  y: (Math.floor(index / SPARK_COLUMNS) + Math.random()) / SPARK_ROWS,
})

function createCardContext(radius: number): CanvasRenderingContext2D {
  const context = createContext(TEXTURE_WIDTH, TEXTURE_HEIGHT)
  context.translate(CARD_BORDER, CARD_BORDER)
  context.beginPath()
  context.roundRect(0, 0, CARD_WIDTH, CARD_HEIGHT, radius)
  return context
}

/** A solid card of light. */
function paintLight(): CanvasRenderingContext2D {
  const context = createCardContext(8)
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

/** A violet copy of a card, with the rank and suit in the places of `CardFace`, and a large suit. */
function paintGhost(rank: Rank, suitPath?: string): CanvasRenderingContext2D {
  const context = createCardContext(8)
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
  context.scale(CARD_WIDTH / LAYOUT_WIDTH, CARD_WIDTH / LAYOUT_WIDTH)
  const { x, y, size } = getIndexRank(rank)
  context.font = `800 ${size}px 'Cinzel Variable', serif`
  context.textAlign = 'center'
  context.lineWidth = 8
  context.strokeText(rank, x, y)
  context.fillText(rank, x, y)
  if (!suitPath) return context
  const suit = new Path2D(suitPath)
  for (const place of [INDEX_SUIT, { x: 158, y: 205, size: 110 }]) {
    context.save()
    context.translate(place.x - place.size / 2, place.y - place.size / 2)
    context.scale(place.size / 24, place.size / 24)
    context.lineWidth = (8 * 24) / place.size
    context.stroke(suit)
    context.fill(suit)
    context.restore()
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
  const ghosts = new Map<string, Texture>()
  const [gold, goldLight, crimson, arcane] = ['gold', 'gold-light', 'crimson', 'arcane'].map(
    getTint,
  )

  const { addPool, draw, isIdle } = createParticles(stage)
  // Later pools are in front. Sparks that add their color to the light would all be white.
  const showTrail = addPool(TRAIL_COUNT)
  const showGlow = addPool(MAX_CARDS)
  const showLight = addPool(MAX_CARDS)
  const showGhost = addPool(GHOST_COUNT)
  const showSpark = addPool(MAX_CARDS * SPARKS_PER_CARD)

  const destroy = start({
    resize() {},
    draw,
    isLively: () => true,
    isIdle,
  })

  return {
    trail(from, to, delay) {
      const start = getMiddle(from)
      const end = getMiddle(to)
      for (let index = 0; index < TRAIL_STARS; index++) {
        const part = (index + Math.random()) / TRAIL_STARS
        // The card is fast at first, so most of its way is behind it early.
        const way = easeOut(part)
        const x = start.x + (end.x - start.x) * way + (Math.random() - 0.5) * to.width * 0.8
        const y = start.y + (end.y - start.y) * way + (Math.random() - 0.2) * to.height * 0.5
        const drift = (Math.random() - 0.5) * to.width * 0.3
        const fall = to.height * (0.25 + Math.random() * 0.35)
        const size = 13 + Math.random() * 12
        const duration = 0.6 + Math.random() * 0.4
        showTrail({
          texture: star,
          tint: pick([gold, gold, goldLight]),
          delay: delay + part * FLIGHT_DURATION,
          duration,
          move(sprite, age) {
            const life = age / duration
            sprite.position.set(x + drift * life, y + fall * life ** 1.6)
            sprite.setSize(size * (1 - 0.5 * life))
            sprite.alpha = ramp(life, 0, 0.15) * (1 - life ** 2)
          },
        })
      }
    },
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
    ...createScoreEffects(container, addTexture, addPool),
    destroy,
  }
}
