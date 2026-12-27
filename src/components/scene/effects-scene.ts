import { CanvasSource, Container, isWebGLSupported, Texture, WebGLRenderer } from 'pixi.js'

/** Slow movement looks the same at this rate, and it halves the work of a 60 Hz screen. */
const FRAMES_PER_SECOND = 30
const LIVELY_FRAMES_PER_SECOND = 60
const MAX_RESOLUTION = 1.5

export const TURN = Math.PI * 2
export const wave = (value: number) => 0.5 + 0.5 * Math.sin(value * TURN)
/** Goes from 0 to 1 and starts again. */
export const loop = (value: number) => value - Math.floor(value)
/** Fades in at the start of a loop and out at its end. */
export const fade = (part: number) => Math.sin(part * Math.PI)

export const getToken = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim()

export function createContext(width: number, height: number): CanvasRenderingContext2D {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('This browser has no 2D canvas')
  return context
}

/** Pixi cannot read oklch colors, so the browser converts them. */
export function getTint(name: string): number {
  const context = createContext(1, 1)
  context.fillStyle = getToken(name)
  context.fillRect(0, 0, 1, 1)
  const [red, green, blue] = context.getImageData(0, 0, 1, 1).data
  return (red << 16) | (green << 8) | blue
}

/** Draws a soft white spot. The sprites add the colors. */
export function paintSpot(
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

export function paintDot(): CanvasRenderingContext2D {
  const context = createContext(64, 64)
  paintSpot(context, 32, 32, 32, 1)
  return context
}

export function paintFog(): CanvasRenderingContext2D {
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
}

/** A beam that gets wider and fainter from its top to its bottom. */
export function paintRay(): CanvasRenderingContext2D {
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
}

interface SceneContent {
  /** Runs before the next draw when the container has a new size. */
  resize(width: number, height: number): void
  /** Moves everything to its place at a time in seconds. */
  draw(time: number): void
  /** Fast movement needs more frames while this is true. */
  isLively?(): boolean
}

interface EffectsScene {
  stage: Container
  /** The scene destroys the texture when it stops. */
  addTexture(context: CanvasRenderingContext2D): Texture
  /** Shows the canvas and starts the frames. Returns a function that removes everything. */
  start(content: SceneContent): () => void
}

/**
 * Prepares a transparent canvas for moving effects inside the container. Fails when the browser
 * cannot do this quickly, so the page keeps its still picture. The resolution is in canvas pixels for
 * each CSS pixel.
 */
export async function createEffectsScene(
  container: HTMLElement,
  resolution = Math.min(window.devicePixelRatio, MAX_RESOLUTION),
): Promise<EffectsScene> {
  // Drawing WebGL without a graphics card would slow down the whole game.
  if (!isWebGLSupported(true)) throw new Error('Fast WebGL is not available')

  const renderer = new WebGLRenderer()
  await renderer.init({
    width: container.clientWidth,
    height: container.clientHeight,
    resolution,
    autoDensity: true,
    backgroundAlpha: 0,
    powerPreference: 'low-power',
    // The scenes need sprites only, so Pixi does not have to load events, filters, and the like.
    skipExtensionImports: true,
  })
  const stage = new Container()
  const textures: Texture[] = []

  return {
    stage,
    addTexture({ canvas }) {
      const texture = new Texture({ source: new CanvasSource({ resource: canvas }) })
      textures.push(texture)
      return texture
    },
    start({ resize, draw, isLively }) {
      let time = 0
      let request = 0
      let last = 0
      const render = () => {
        draw(time)
        renderer.render(stage)
      }
      const tick = (now: number) => {
        request = requestAnimationFrame(tick)
        const elapsed = now - last
        const rate = isLively?.() ? LIVELY_FRAMES_PER_SECOND : FRAMES_PER_SECOND
        // Half a screen refresh of slack, or uneven timing would skip every other frame.
        if (elapsed < 1000 / rate - 8) return
        last = now
        // After a pause, the scene goes on from where it was.
        time += Math.min(elapsed, 100) / 1000
        render()
      }
      const updateRunning = () => {
        cancelAnimationFrame(request)
        if (!document.hidden) request = requestAnimationFrame(tick)
      }
      const observer = new ResizeObserver(() => {
        const { clientWidth: width, clientHeight: height } = container
        // A hidden container has no size.
        if (width === 0 || height === 0) return
        resize(width, height)
        renderer.resize(width, height)
        // Resizing clears the canvas, and waiting for the next frame would show that.
        render()
      })

      renderer.canvas.className = 'animate-in fade-in [animation-duration:1s]'
      container.append(renderer.canvas)
      observer.observe(container)
      document.addEventListener('visibilitychange', updateRunning)
      updateRunning()

      return () => {
        cancelAnimationFrame(request)
        observer.disconnect()
        document.removeEventListener('visibilitychange', updateRunning)
        stage.destroy({ children: true })
        for (const texture of textures) texture.destroy(true)
        renderer.destroy({ removeView: true })
      }
    },
  }
}
