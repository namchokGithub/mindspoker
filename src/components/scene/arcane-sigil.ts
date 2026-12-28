import { Container, Sprite, type Texture } from 'pixi.js'

import { ARCANE_GRADIENTS } from '@/components/scene/arcane-gradients'
import {
  createContext,
  getTint,
  getToken,
  paintDot,
  TURN,
  wave,
  type EffectsScene,
} from '@/components/scene/effects-scene'
import { SIGIL_REACH, type Point } from '@/components/scene/gilded-painter'
import {
  createParticles,
  easeOut,
  getHexTint,
  paintStar,
  pick,
  ramp,
} from '@/components/scene/particles'
import {
  getSigilBands,
  getSigilLevel,
  MAX_SIGIL_LEVEL,
  paintCrown,
  paintFrame,
  paintSeal,
  paintSilk,
} from '@/components/scene/sigil-art'
import type { SigilDesign, TableSigil } from '@/components/scene/table-effects-layer'

/** In seconds. */
const FADE_DURATION = 0.9
const RELEASE_DURATION = 0.9
/** The frame, the seal, and the crowns wake up one after another. */
const WAKE_INTERVAL = 0.14

const FRAME_RADIUS = 0.965
const COMET_COUNT = 5
const COMET_PARTS = 16
const TWINKLE_COUNT = 14
const SPARK_COUNT = 160
/** From this level on, silk of light flows around the frame. */
const SILK_LEVEL = 5

/** Goes most of the way to its goal in this many seconds, so no change is a jump. */
const glide = (from: number, to: number, elapsed: number, duration: number) =>
  from + (to - from) * (1 - Math.exp(-elapsed / duration))

function paintDisc(): CanvasRenderingContext2D {
  const context = createContext(256, 256)
  const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128 / SIGIL_REACH)
  gradient.addColorStop(0, getToken('hall-shadow'))
  gradient.addColorStop(0.97, getToken('hall-shadow'))
  gradient.addColorStop(1, 'transparent')
  context.fillStyle = gradient
  context.fillRect(0, 0, 256, 256)
  return context
}

/** A drawing that can be painted again. Only the change goes to the graphics card. */
interface Canvas {
  context: CanvasRenderingContext2D
  texture: Texture
}

/** One sigil on the table. There are two, so one can fade while the next one appears. */
interface Slot {
  /** What is painted now. */
  design: SigilDesign | null
  container: Container
  glow: Sprite
  disc: Sprite
  frame: Sprite
  frameEnergy: Sprite
  seal: Sprite
  sealEnergy: Sprite
  /** Copies of the lines, which grow and fade when the power is released. */
  echoes: { frame: Sprite; seal: Sprite }
  crowns: Sprite[]
  canvases: { frame: Canvas; seal: Canvas; sealEnergy: Canvas }
  /** How much of it shows. */
  level: number
  /** The level when it started to fade. */
  fadesFrom: number
  fadesAt: number
}

/**
 * The gilded sigil of a poker hand, flat on the table under the cards. It is faint while the hand is
 * selected. In a play it wakes up, gathers power with each step, releases it with the final score,
 * and fades.
 */
export function createArcaneSigil({ stage, addTexture }: EffectsScene) {
  // A phone shows it smaller, and has less memory.
  const textureSize = window.innerWidth < 1024 ? 768 : 1024
  const dot = addTexture(paintDot())
  const star = addTexture(paintStar())
  const disc = addTexture(paintDisc())
  const crown = addTexture(paintCrown())
  const silkTexture = addTexture(paintSilk())
  const [gold, goldLight, crimson] = ['gold', 'gold-light', 'crimson'].map(getTint)

  const addCanvas = (size: number): Canvas => {
    const context = createContext(size, size)
    return { context, texture: addTexture(context, { hasMipmaps: true }) }
  }
  const frameEnergy = addCanvas(textureSize / 2)
  paintFrame(frameEnergy.context, 'highCard', true)

  // The parts turn inside flat containers, so they keep the shape of the table.
  const silkContainer = stage.addChild(new Container())
  const silk = [1, -1].map((direction) => {
    const sprite = new Sprite({ texture: silkTexture, anchor: 0.5, blendMode: 'add' })
    sprite.setSize(2 * SIGIL_REACH * 1.3)
    return { sprite: silkContainer.addChild(sprite), direction }
  })

  const createSlot = (): Slot => {
    const container = stage.addChild(new Container({ visible: false }))
    const canvases = {
      frame: addCanvas(textureSize),
      seal: addCanvas(textureSize),
      sealEnergy: addCanvas(textureSize / 2),
    }
    const addSprite = (texture: Texture, isLight = false, size = 2 * SIGIL_REACH) => {
      const sprite = new Sprite({ texture, anchor: 0.5, blendMode: isLight ? 'add' : 'normal' })
      sprite.setSize(size)
      return container.addChild(sprite)
    }
    return {
      design: null,
      container,
      canvases,
      glow: addSprite(dot, false, 2.9),
      disc: addSprite(disc),
      seal: addSprite(canvases.seal.texture),
      sealEnergy: addSprite(canvases.sealEnergy.texture, true),
      frame: addSprite(canvases.frame.texture),
      frameEnergy: addSprite(frameEnergy.texture, true),
      echoes: {
        frame: addSprite(frameEnergy.texture, true),
        seal: addSprite(canvases.sealEnergy.texture, true),
      },
      crowns: [addSprite(crown), addSprite(crown)],
      level: 0,
      fadesFrom: 0,
      fadesAt: 0,
    }
  }
  const slots = [createSlot(), createSlot()]

  const comets = Array.from({ length: COMET_COUNT * COMET_PARTS }, () =>
    stage.addChild(new Sprite({ texture: dot, anchor: 0.5, blendMode: 'add' })),
  )
  const twinkles = Array.from({ length: TWINKLE_COUNT }, () => ({
    sprite: stage.addChild(new Sprite({ texture: star, anchor: 0.5 })),
    a: Math.random(),
    b: Math.random(),
    c: Math.random(),
  }))
  const particles = createParticles(stage)
  const showSpark = particles.addPool(SPARK_COUNT)

  let time = 0
  let current = slots[0]
  /** Null while the last sigil fades. */
  let shown: TableSigil | null = null
  let wokeAt = -Infinity
  let releasedAt = -Infinity
  let livelyUntil = 0
  /** How awake the frame, the seal, and the crowns are, from 0 to 1. */
  const wakes = [0, 0, 0]
  let charge = 0
  let speed = 0.5
  let frameTurn = 0
  let sealTurn = 0
  let cometPart = 0
  let x = 0
  let y = 0
  let radiusX = 0
  let radiusY = 0

  const stayLively = (duration: number) => {
    livelyUntil = Math.max(livelyUntil, time + duration)
  }

  const paint = (slot: Slot, { hand, suit }: SigilDesign) => {
    if (slot.design?.hand === hand && slot.design.suit === suit) return
    slot.design = { hand, suit }
    const { frame, seal, sealEnergy } = slot.canvases
    paintFrame(frame.context, hand)
    paintSeal(seal.context, hand, suit)
    paintSeal(sealEnergy.context, hand, suit, true)
    for (const { texture } of [frame, seal, sealEnergy]) texture.source.update()
    const [shadow, highlight] = ARCANE_GRADIENTS[hand].map(getHexTint)
    slot.glow.tint = hand === 'fourOfAKind' ? crimson : shadow
    slot.sealEnergy.tint = slot.frameEnergy.tint = highlight
    slot.echoes.frame.tint = slot.echoes.seal.tint = highlight
    for (const sprite of slot.crowns) sprite.visible = hand === 'royalStraightFlush'
  }

  /** Stars and sparks fly away from the frame. */
  const emit = (count: number, reach: number, spread: number) => {
    const hand = current.design!.hand
    const highlight = getHexTint(ARCANE_GRADIENTS[hand][1])
    const tints = [highlight, highlight, gold, goldLight]
    if (hand === 'fourOfAKind') tints.push(crimson, crimson)
    const scale = Math.min(Math.max(radiusY / 150, 0.6), 1.4)
    for (let index = 0; index < count; index++) {
      const angle = Math.random() * TURN
      const duration = 0.6 + Math.random() * 0.6
      const size = (10 + Math.random() ** 2 * 26) * scale
      showSpark({
        texture: star,
        tint: pick(tints),
        delay: Math.random() * spread,
        duration,
        move(sprite, age) {
          const part = age / duration
          const distance = 0.9 + (reach - 0.9) * easeOut(part)
          const turned = angle + 0.3 * easeOut(part)
          sprite.position.set(
            x + Math.cos(turned) * radiusX * distance,
            y + Math.sin(turned) * radiusY * distance,
          )
          sprite.setSize(size * (1 - 0.4 * part))
          sprite.alpha = ramp(age, 0, 0.12) * (1 - part ** 2)
        },
      })
    }
  }

  const drawComets = (level: number, highlight: number) => {
    const hand = current.design!.hand
    const bands = getSigilBands(hand)
    const count = Math.min(1 + Math.ceil(getSigilLevel(hand) / 2.25), COMET_COUNT)
    const size = Math.min(radiusX, radiusY) * 0.085
    comets.forEach((sprite, index) => {
      const comet = Math.floor(index / COMET_PARTS)
      const behind = (index % COMET_PARTS) / COMET_PARTS
      sprite.visible = comet < count && wakes[1] > 0.02
      if (!sprite.visible) return
      // The first one runs around the frame, and the others along the bands of the seal.
      const isOnFrame = comet === 0
      const part = cometPart * (isOnFrame ? 0.8 : 1) + comet * 0.37 - behind * 0.08
      let point: Point
      if (isOnFrame) {
        point = [Math.sin(part * TURN) * FRAME_RADIUS, -Math.cos(part * TURN) * FRAME_RADIUS]
      } else {
        const band = bands[(comet - 1) % bands.length]
        const place = (part - Math.floor(part)) * band.length
        const from = band[Math.floor(place) % band.length]
        const to = band[(Math.floor(place) + 1) % band.length]
        const mix = place % 1
        point = [from[0] + (to[0] - from[0]) * mix, from[1] + (to[1] - from[1]) * mix]
      }
      const turn = isOnFrame ? frameTurn : sealTurn
      sprite.position.set(
        x + (point[0] * Math.cos(turn) - point[1] * Math.sin(turn)) * radiusX,
        y + (point[0] * Math.sin(turn) + point[1] * Math.cos(turn)) * radiusY,
      )
      sprite.setSize(size * (1 - behind))
      sprite.tint = behind < 0.2 ? goldLight : highlight
      sprite.alpha = 0.95 * level * wakes[1] * (1 - behind) ** 1.5
    })
  }

  const drawTwinkles = (level: number, highlight: number) => {
    const count = 2 + getSigilLevel(current.design!.hand) * 1.3
    twinkles.forEach(({ sprite, a, b, c }, index) => {
      sprite.visible = index < count && level > 0.02
      if (!sprite.visible) return
      const life = time * (0.22 + c * 0.2) + a
      // Each star appears at another place the next time.
      const round = Math.floor(life)
      const angle = (a + round * 0.618) * TURN
      const distance = 0.3 + ((b + round * 0.37) % 1) * 0.8
      const shine = Math.sin((life - round) * Math.PI)
      sprite.position.set(
        x + Math.cos(angle) * radiusX * distance,
        y + Math.sin(angle) * radiusY * distance,
      )
      sprite.tint = index % 3 ? goldLight : highlight
      sprite.setSize((12 + c * 14) * shine)
      sprite.alpha = level * shine * (0.35 + 0.6 * wakes[0])
    })
  }

  const drawSlot = (slot: Slot, elapsed: number, flash: number, release: number) => {
    const isShown = shown !== null && slot === current
    if (isShown) {
      slot.level = glide(slot.level, 1, elapsed, 0.25)
      slot.fadesFrom = slot.level
      slot.fadesAt = time
    } else {
      const part = Math.min((time - slot.fadesAt) / FADE_DURATION, 1)
      slot.level = slot.fadesFrom * (0.5 + 0.5 * Math.cos(part * Math.PI))
    }
    const { level } = slot
    slot.container.visible = level > 0.001
    if (!slot.container.visible || !slot.design) return

    const richness = getSigilLevel(slot.design.hand) / MAX_SIGIL_LEVEL
    const scale = isShown ? 0.92 + 0.08 * level : 1 + 0.06 * (1 - level)
    slot.container.position.set(x, y)
    slot.container.scale.set(radiusX * scale, radiusY * scale)
    slot.frame.rotation = slot.frameEnergy.rotation = frameTurn
    slot.seal.rotation = slot.sealEnergy.rotation = sealTurn

    // The sigil of another selected hand stays asleep.
    const [frameWake, sealWake, crownWake] = slot === current ? wakes : [0, 0, 0]
    const power = sealWake * (0.1 + 0.28 * charge) + 0.38 * flash
    slot.disc.alpha = level * (0.4 + 0.35 * frameWake)
    slot.frame.alpha = level * (0.5 + 0.5 * frameWake)
    slot.seal.alpha = level * (0.45 + 0.45 * sealWake)
    slot.frameEnergy.alpha = level * power
    slot.sealEnergy.alpha = level * power
    slot.glow.alpha =
      level * ((0.16 + 0.3 * richness) * (0.3 + 0.7 * charge * frameWake) + 0.25 * flash)
    // A better hand releases more.
    const echoes = [slot.echoes.frame, slot.echoes.seal]
    echoes.forEach((sprite, index) => {
      sprite.visible = slot === current && release < 1
      sprite.rotation = index ? sealTurn : frameTurn
      sprite.setSize(2 * SIGIL_REACH * (1 + (0.25 + 0.45 * richness) * easeOut(release)))
      sprite.alpha = level * (0.4 + 0.6 * richness) * (1 - release) ** 1.5
    })
    slot.crowns.forEach((sprite, index) => {
      // Upright on both sides of the frame, below the cards.
      const size = radiusY * 0.42 * (0.8 + 0.2 * crownWake + 0.1 * flash)
      sprite.position.set((index ? 1 : -1) * 0.86, 0.14)
      sprite.setSize(size / radiusX, size / radiusY)
      sprite.alpha = level * (0.4 + 0.6 * crownWake)
    })
  }

  return {
    /** Fits it on the table, between the piles of chips. */
    resize(width: number, height: number) {
      x = width / 2
      y = height / 2
      radiusX = Math.min(width * 0.365, window.innerWidth * 0.47)
      radiusY = Math.min(height * 0.455, radiusX)
      // An almost round sigil looks like a mistake.
      if (radiusX < radiusY * 1.25) radiusX = radiusY
    },
    /** Null lets it fade. */
    show(sigil: TableSigil | null) {
      const before = shown
      shown = sigil
      stayLively(FADE_DURATION + 0.1)
      if (!sigil) return

      const { design } = current
      if (design?.hand !== sigil.hand || design.suit !== sigil.suit) {
        const next = slots.find((slot) => slot !== current)!
        // It may still be fading with another design.
        next.level = 0
        paint(next, sigil)
        current = next
        charge = 0
        wakes.fill(0)
      }
      const sparks = 2 + getSigilLevel(sigil.hand) * 2.5
      if (sigil.stage === 'charging') {
        if (before?.stage !== 'charging') wokeAt = time
        emit(Math.round(sparks * (0.3 + 0.5 * sigil.charge)), 1.15, 0.25)
      } else if (sigil.stage === 'released' && before?.stage !== 'released') {
        releasedAt = time
        emit(Math.round(sparks * 2.2), 1.5, 0.15)
      }
    },
    draw(now: number) {
      const elapsed = now - time
      time = now
      const isAwake = shown !== null && shown.stage !== 'resting'
      if (isAwake) stayLively(0.1)

      const sinceRelease = (time - releasedAt) / RELEASE_DURATION
      // One soft rise and fall.
      const flash =
        sinceRelease < 0.28
          ? Math.sin(ramp(sinceRelease, 0, 0.28) * (Math.PI / 2)) ** 2
          : 0.5 + 0.5 * Math.cos(ramp(sinceRelease, 0.28, 1) * Math.PI)
      wakes.forEach((wake, index) => {
        if (isAwake && time - wokeAt < index * WAKE_INTERVAL) return
        // A fading sigil keeps its light until it is gone.
        if (shown) wakes[index] = glide(wake, isAwake ? 1 : 0, elapsed, 0.16)
      })
      if (shown) charge = glide(charge, isAwake ? shown.charge : 0, elapsed, 0.25)
      speed = glide(speed, isAwake ? 1 + 1.2 * charge : 0.5, elapsed, 0.4)
      frameTurn += elapsed * 0.07 * speed
      sealTurn -= elapsed * 0.1 * speed
      cometPart += elapsed * (0.16 + 0.2 * charge)

      for (const slot of slots) drawSlot(slot, elapsed, flash, sinceRelease)
      const { design, level } = current
      const richness = design ? getSigilLevel(design.hand) : 0
      const [shadow, highlight] = design ? ARCANE_GRADIENTS[design.hand].map(getHexTint) : [0, 0]
      silkContainer.position.set(x, y)
      silkContainer.scale.set(radiusX, radiusY)
      for (const { sprite, direction } of silk) {
        const strength = ((richness - SILK_LEVEL + 1) / 5) * 0.6 * charge + 0.25 * flash
        sprite.alpha = level * wakes[0] * strength * (0.85 + 0.15 * wave(time * 0.2 * direction))
        sprite.visible = richness >= SILK_LEVEL && sprite.alpha > 0.001
        sprite.tint = design?.hand === 'fourOfAKind' ? crimson : direction > 0 ? shadow : highlight
        sprite.rotation = direction * time * 0.13
      }
      if (design) {
        drawComets(level, highlight)
        drawTwinkles(level, highlight)
      } else
        for (const sprite of [...comets, ...twinkles.map((it) => it.sprite)]) sprite.visible = false
      particles.draw(time)
    },
    isLively: () => time < livelyUntil,
  }
}
