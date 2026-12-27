import {
  CanvasSource,
  Container,
  isWebGLSupported,
  Sprite,
  Texture,
  WebGLRenderer,
  type BLEND_MODES,
} from 'pixi.js'

import { fitFrame, getRose, type Point } from '@/components/scene/palace-frame'
import { suitPaths } from '@/components/scene/suit-paths'
import type { Suit } from '@/engine'

/** Slow movement looks the same at this rate, and it halves the work of a 60 Hz screen. */
const FRAMES_PER_SECOND = 30
const MAX_RESOLUTION = 1.5

/** The parts of the page that the effects follow. */
interface View {
  width: number
  height: number
  isTall: boolean
  rose: Point & { radius: number }
  /** The far edge of the table. */
  tableY: number
}

/** One sprite of a layer. Its numbers from 0 to 1 are random, but stay the same while it lives. */
interface Mote {
  sprite: Sprite
  size: number
  a: number
  b: number
  c: number
}

/** Places a mote at a time in seconds. Returns how visible it is, from 0 to 1. */
type Motion = (mote: Mote, time: number, view: View) => number

interface Layer {
  texture: keyof typeof painters
  /** How many there are on a large page. Small pages show fewer. */
  count: number
  /** The smallest and largest width in pixels. Motions that set their own scale ignore it. */
  size: [number, number]
  colors: string[]
  alpha: number
  blend: BLEND_MODES
  motion: Motion
}

const TURN = Math.PI * 2
const wave = (value: number) => 0.5 + 0.5 * Math.sin(value * TURN)
/** Goes from 0 to 1 and starts again. */
const loop = (value: number) => value - Math.floor(value)
/** Fades in at the start of a loop and out at its end. */
const fade = (part: number) => Math.sin(part * Math.PI)

const motions = {
  /** Banks of fog that cross the hall and leave on the other side. */
  fog({ sprite, size, a, b, c }, time, { width, height }) {
    const part = loop(a + time * (0.006 + c * 0.006))
    const fogWidth = Math.max(width, height) * size
    sprite.setSize(fogWidth, fogWidth * 0.5)
    sprite.position.set(part * (width + fogWidth) - fogWidth / 2, height * (0.45 + b * 0.5))
    return fade(part) * (0.6 + 0.4 * wave(time * 0.05 + b))
  },
  /** Beams that sway below the rose window. */
  ray({ sprite, a, b, c }, time, { height, rose }) {
    sprite.anchor.set(0.5, 0)
    sprite.position.set(rose.x, rose.y)
    sprite.setSize(rose.radius * (0.7 + b * 0.7), height * 0.95)
    sprite.rotation = (a - 0.5) * 1.7 + Math.sin(time * 0.06 + c * TURN) * 0.12
    return 0.25 + 0.75 * wave(time * (0.03 + b * 0.04) + c)
  },
  /** Bright arcs that run around the rose window. */
  arc({ sprite, a, b, c }, time, { rose }) {
    const width = rose.radius * (2.16 + b * 0.55)
    sprite.setSize(width, width)
    sprite.position.set(rose.x, rose.y)
    sprite.rotation = (a + time * (0.02 + c * 0.03) * (c > 0.5 ? 1 : -1)) * TURN
    return 0.45 + 0.55 * wave(time * 0.08 + a)
  },
  /** Energy that circles the rose window and slowly rises and sinks around it. */
  orbit({ sprite, a, b, c }, time, { rose }) {
    const angle = (a + time * (0.015 + b * 0.025)) * TURN
    const distance = rose.radius * (1.1 + c * 0.6 + 0.12 * Math.sin(time * 0.4 + a * TURN))
    sprite.position.set(rose.x + Math.cos(angle) * distance, rose.y + Math.sin(angle) * distance)
    return 0.3 + 0.7 * wave(time * 0.2 + b)
  },
  /** Dust that hangs in the light. */
  dust({ sprite, a, b, c }, time, { width, height }) {
    sprite.position.set(
      loop(a + time * (c - 0.5) * 0.012) * width + Math.sin(time * 0.3 + b * TURN) * 12,
      loop(b - time * (0.004 + c * 0.008)) * height,
    )
    return 0.35 + 0.65 * wave(time * (0.08 + c * 0.1) + a)
  },
  /** Stars that appear for a moment under the vault, each time somewhere else. */
  star({ sprite, a, b, c }, time, { width, height }) {
    const lives = time * (0.1 + c * 0.1) + a
    const life = Math.floor(lives)
    const part = loop(lives)
    sprite.position.set(loop(a + life * 0.382) * width, loop(b + life * 0.618) * height * 0.62)
    sprite.rotation = part * 0.6
    return fade(part) ** 3
  },
  /** Golden sparks that rise from the table. */
  spark({ sprite, a, b, c }, time, { width, height, tableY }) {
    const part = loop(b + time * (0.035 + c * 0.04))
    sprite.position.set(
      a * width + Math.sin(time * 0.7 + b * TURN) * 18 * (1 + part),
      tableY + height * 0.1 - part * height * (0.35 + c * 0.35),
    )
    sprite.rotation = time * (c - 0.5)
    return fade(part) * (0.55 + 0.45 * wave(time * 1.3 + a))
  },
} satisfies Record<string, Motion>

/** From back to front. Colors are names of theme tokens. */
const layers: Layer[] = [
  {
    texture: 'ray',
    count: 6,
    size: [1, 1],
    colors: ['candle', 'crimson'],
    alpha: 0.34,
    blend: 'add',
    motion: motions.ray,
  },
  {
    texture: 'fog',
    count: 5,
    size: [0.6, 1],
    colors: ['crimson', 'primary', 'arcane'],
    alpha: 0.4,
    blend: 'normal',
    motion: motions.fog,
  },
  {
    texture: 'arc',
    count: 4,
    size: [1, 1],
    colors: ['gold', 'arcane', 'candle'],
    alpha: 0.6,
    blend: 'add',
    motion: motions.arc,
  },
  {
    texture: 'dot',
    count: 26,
    size: [5, 13],
    colors: ['arcane', 'primary', 'candle'],
    alpha: 0.8,
    blend: 'add',
    motion: motions.orbit,
  },
  {
    texture: 'dot',
    count: 60,
    size: [3, 9],
    colors: ['candle', 'gold-light'],
    alpha: 0.6,
    blend: 'add',
    motion: motions.dust,
  },
  {
    texture: 'star',
    count: 24,
    size: [12, 34],
    colors: ['gold-light', 'gold-light', 'arcane'],
    alpha: 0.9,
    blend: 'add',
    motion: motions.star,
  },
  {
    texture: 'star',
    count: 34,
    size: [8, 20],
    colors: ['gold', 'candle'],
    alpha: 0.95,
    blend: 'add',
    motion: motions.spark,
  },
]

interface FloatingCard {
  suit: Suit
  /** The middle of its path on a wide and a tall page, as parts of the page. */
  wide: Point
  tall: Point
  /** 1 is the nearest and largest. */
  size: number
  turn: number
}

/** They stay clear of the name of the game and of text without a panel. */
const floatingCards: FloatingCard[] = [
  { suit: 'spades', wide: { x: 0.265, y: 0.4 }, tall: { x: 0.2, y: 0.15 }, size: 1, turn: -0.3 },
  {
    suit: 'hearts',
    wide: { x: 0.735, y: 0.35 },
    tall: { x: 0.85, y: 0.19 },
    size: 0.92,
    turn: 0.35,
  },
  { suit: 'clubs', wide: { x: 0.2, y: 0.62 }, tall: { x: 0.07, y: 0.51 }, size: 0.75, turn: 0.4 },
  {
    suit: 'diamonds',
    wide: { x: 0.8, y: 0.6 },
    tall: { x: 0.94, y: 0.5 },
    size: 0.85,
    turn: -0.35,
  },
  { suit: 'hearts', wide: { x: 0.31, y: 0.16 }, tall: { x: 0.14, y: 0.33 }, size: 0.55, turn: 0.6 },
  { suit: 'spades', wide: { x: 0.69, y: 0.13 }, tall: { x: 0.88, y: 0.36 }, size: 0.5, turn: -0.6 },
  {
    suit: 'diamonds',
    wide: { x: 0.15, y: 0.3 },
    tall: { x: 0.25, y: 0.87 },
    size: 0.6,
    turn: -0.15,
  },
  { suit: 'clubs', wide: { x: 0.86, y: 0.26 }, tall: { x: 0.8, y: 0.89 }, size: 0.62, turn: 0.2 },
]

const getToken = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim()

function createContext(width: number, height: number): CanvasRenderingContext2D {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('This browser has no 2D canvas')
  return context
}

/** Pixi cannot read oklch colors, so the browser converts them. */
function getTint(name: string): number {
  const context = createContext(1, 1)
  context.fillStyle = getToken(name)
  context.fillRect(0, 0, 1, 1)
  const [red, green, blue] = context.getImageData(0, 0, 1, 1).data
  return (red << 16) | (green << 8) | blue
}

/** Draws a soft white spot. The sprites add the colors. */
function paintSpot(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  alpha: number,
) {
  const gradient = context.createRadialGradient(x, y, 0, x, y, radius)
  gradient.addColorStop(0, `rgb(255 255 255 / ${alpha})`)
  gradient.addColorStop(0.35, `rgb(255 255 255 / ${alpha * 0.4})`)
  gradient.addColorStop(1, 'rgb(255 255 255 / 0)')
  context.fillStyle = gradient
  context.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

const painters = {
  dot() {
    const context = createContext(64, 64)
    paintSpot(context, 32, 32, 32, 1)
    return context
  },
  star() {
    const context = createContext(96, 96)
    paintSpot(context, 48, 48, 30, 0.6)
    context.fillStyle = 'white'
    context.beginPath()
    context.moveTo(48, 0)
    for (const [x, y] of [
      [96, 48],
      [48, 96],
      [0, 48],
      [48, 0],
    ])
      context.quadraticCurveTo(48, 48, x, y)
    context.fill()
    return context
  },
  fog() {
    const context = createContext(512, 256)
    for (let index = 0; index < 70; index++) {
      const angle = Math.random() * TURN
      const distance = Math.random()
      const radius = 30 + Math.random() * 50
      const x = 256 + Math.cos(angle) * distance * (256 - radius)
      const y = 128 + Math.sin(angle) * distance * (128 - radius)
      paintSpot(context, x, y, radius, 0.28)
    }
    return context
  },
  ray() {
    const context = createContext(128, 256)
    const across = context.createLinearGradient(0, 0, 128, 0)
    across.addColorStop(0, 'rgb(255 255 255 / 0)')
    across.addColorStop(0.5, 'white')
    across.addColorStop(1, 'rgb(255 255 255 / 0)')
    context.fillStyle = across
    context.beginPath()
    context.moveTo(52, 0)
    context.lineTo(76, 0)
    context.lineTo(128, 256)
    context.lineTo(0, 256)
    context.fill()
    const down = context.createLinearGradient(0, 0, 0, 256)
    down.addColorStop(0, 'white')
    down.addColorStop(1, 'rgb(255 255 255 / 0)')
    context.globalCompositeOperation = 'destination-in'
    context.fillStyle = down
    context.fillRect(0, 0, 128, 256)
    return context
  },
  arc() {
    const context = createContext(512, 512)
    const gradient = context.createConicGradient(0, 256, 256)
    gradient.addColorStop(0, 'rgb(255 255 255 / 0)')
    gradient.addColorStop(0.32, 'white')
    gradient.addColorStop(0.34, 'rgb(255 255 255 / 0)')
    context.strokeStyle = gradient
    // A thin bright line inside a wide faint one.
    for (const [lineWidth, alpha] of [
      [18, 0.1],
      [9, 0.2],
      [2, 0.9],
    ]) {
      context.globalAlpha = alpha
      context.lineWidth = lineWidth
      context.beginPath()
      context.arc(256, 256, 244, 0, TURN)
      context.stroke()
    }
    return context
  },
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

const toTexture = ({ canvas }: CanvasRenderingContext2D) =>
  new Texture({ source: new CanvasSource({ resource: canvas }) })

function createMotes(layer: Layer, texture: Texture): Mote[] {
  const tints = layer.colors.map(getTint)
  return Array.from({ length: layer.count }, (_, index) => {
    const [smallest, largest] = layer.size
    const size = smallest + (largest - smallest) * Math.random()
    const sprite = new Sprite({ texture, anchor: 0.5, blendMode: layer.blend })
    sprite.tint = tints[index % tints.length]
    sprite.scale.set(size / texture.width)
    return { sprite, size, a: Math.random(), b: Math.random(), c: Math.random() }
  })
}

function getView(width: number, height: number): View {
  const { frame, scale, left, top } = fitFrame(width, height)
  const rose = getRose(frame)
  return {
    width,
    height,
    isTall: frame.id === 'tall',
    rose: { x: left + rose.x * scale, y: top + rose.y * scale, radius: rose.radius * scale },
    tableY: top + frame.table.y * scale,
  }
}

/**
 * Draws moving fog, light, sparks, and cards on a transparent canvas inside the container. Fails
 * when the browser cannot do this quickly, so the page keeps its still background.
 */
export async function createPalaceEffects(container: HTMLElement): Promise<{ destroy(): void }> {
  // Drawing WebGL without a graphics card would slow down the whole game.
  if (!isWebGLSupported(true)) throw new Error('Fast WebGL is not available')

  const renderer = new WebGLRenderer()
  await renderer.init({
    width: container.clientWidth,
    height: container.clientHeight,
    resolution: Math.min(window.devicePixelRatio, MAX_RESOLUTION),
    autoDensity: true,
    backgroundAlpha: 0,
    powerPreference: 'low-power',
    // The scene needs sprites only, so Pixi does not have to load events, filters, and the like.
    skipExtensionImports: true,
  })

  const stage = new Container()
  const textures: Texture[] = []
  const keep = (texture: Texture) => {
    textures.push(texture)
    return texture
  }
  const textureOf = new Map<Layer['texture'], Texture>()
  const animatedLayers = layers.map((layer) => {
    const texture = textureOf.get(layer.texture) ?? keep(toTexture(painters[layer.texture]()))
    textureOf.set(layer.texture, texture)
    const motes = createMotes(layer, texture)
    stage.addChild(...motes.map((mote) => mote.sprite))
    return { ...layer, motes }
  })

  const back = keep(toTexture(paintCard()))
  const glowTint = getTint('candle')
  const cards = floatingCards.map((card, index) => {
    const face = keep(toTexture(paintCard(card.suit)))
    const glow = new Sprite({ texture: textureOf.get('dot'), anchor: 0.5, blendMode: 'add' })
    glow.tint = glowTint
    const sprite = new Sprite({ texture: face, anchor: 0.5 })
    stage.addChild(glow, sprite)
    return { ...card, face, glow, sprite, phase: index * 0.37 }
  })

  let view = getView(container.clientWidth, container.clientHeight)
  let time = 0

  const draw = () => {
    const density = Math.min(1, Math.sqrt((view.width * view.height) / (1280 * 800)))
    for (const { motes, motion, alpha } of animatedLayers) {
      motes.forEach((mote, index) => {
        mote.sprite.visible = index < Math.ceil(motes.length * density)
        if (mote.sprite.visible) mote.sprite.alpha = motion(mote, time, view) * alpha
      })
    }
    for (const { sprite, glow, face, wide, tall, size, turn, phase } of cards) {
      const place = view.isTall ? tall : wide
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
    renderer.render(stage)
  }

  let request = 0
  let last = 0
  const tick = (now: number) => {
    request = requestAnimationFrame(tick)
    const elapsed = now - last
    // Half a screen refresh of slack, or uneven timing would skip every other frame.
    if (elapsed < 1000 / FRAMES_PER_SECOND - 8) return
    last = now
    // After a pause, the scene goes on from where it was.
    time += Math.min(elapsed, 100) / 1000
    draw()
  }
  const updateRunning = () => {
    cancelAnimationFrame(request)
    if (!document.hidden) request = requestAnimationFrame(tick)
  }
  const observer = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = container
    // A hidden container has no size.
    if (width === 0 || height === 0) return
    view = getView(width, height)
    renderer.resize(width, height)
    // Resizing clears the canvas, and waiting for the next frame would show that.
    draw()
  })

  renderer.canvas.className = 'animate-in fade-in [animation-duration:1s]'
  container.append(renderer.canvas)
  observer.observe(container)
  document.addEventListener('visibilitychange', updateRunning)
  updateRunning()

  return {
    destroy() {
      cancelAnimationFrame(request)
      observer.disconnect()
      document.removeEventListener('visibilitychange', updateRunning)
      stage.destroy({ children: true })
      for (const texture of textures) texture.destroy(true)
      renderer.destroy({ removeView: true })
    },
  }
}
