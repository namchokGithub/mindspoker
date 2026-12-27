import { Sprite, type Texture } from 'pixi.js'

import {
  createContext,
  createEffectsScene,
  getTint,
  getToken,
  wave,
} from '@/components/scene/effects-scene'
import { fitFrame, getRose } from '@/components/scene/palace-frame'
import { panes } from '@/components/scene/rose-panes'

const GLASS_SIZE = 768

/** Only the glass, so the frame between the panes stays dark when they light up. */
function paintGlass(): CanvasRenderingContext2D {
  const context = createContext(GLASS_SIZE, GLASS_SIZE)
  context.translate(GLASS_SIZE / 2, GLASS_SIZE / 2)
  context.scale(GLASS_SIZE / 200, GLASS_SIZE / 200)
  for (const { path, color, opacity } of panes) {
    context.globalAlpha = opacity
    context.fillStyle = getToken(color)
    context.fill(new Path2D(path))
  }
  return context
}

/** Fades evenly from its middle to nothing, without a bright spot. */
function paintHalo(): CanvasRenderingContext2D {
  const context = createContext(256, 256)
  const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128)
  for (let step = 0; step <= 8; step++) {
    const alpha = Math.cos((step / 8) * (Math.PI / 2)) ** 2
    gradient.addColorStop(step / 8, `rgb(255 255 255 / ${alpha})`)
  }
  context.fillStyle = gradient
  context.fillRect(0, 0, 256, 256)
  return context
}

/**
 * Light behind the rose window that slowly gets brighter and darker, on a transparent canvas inside
 * the container. For pages in front of the dark hall.
 */
export async function createWindowLight(container: HTMLElement): Promise<{ destroy(): void }> {
  // One canvas pixel for each CSS pixel is sharp enough for light, and costs less.
  const { stage, addTexture, start } = await createEffectsScene(container, 1)
  const addSprite = (texture: Texture) =>
    stage.addChild(new Sprite({ texture, anchor: 0.5, blendMode: 'add' }))
  const halo = addSprite(addTexture(paintHalo()))
  halo.tint = getTint('crimson')
  const glass = addSprite(addTexture(paintGlass()))

  return {
    destroy: start({
      resize(width, height) {
        const { frame, scale, left, top } = fitFrame(width, height)
        const rose = getRose(frame)
        halo.setSize(rose.radius * scale * 5)
        glass.setSize(rose.radius * scale * 2)
        for (const sprite of [halo, glass])
          sprite.position.set(left + rose.x * scale, top + rose.y * scale)
      },
      draw(time) {
        // Two waves of different lengths, so the light does not repeat like a machine.
        const light = 0.65 * wave(time / 14) + 0.35 * wave(time / 6.1 + 0.3)
        halo.alpha = 0.06 + 0.16 * light
        glass.alpha = 0.05 + 0.5 * light
      },
    }),
  }
}
