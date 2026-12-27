import { Sprite } from 'pixi.js'

import {
  createEffectsScene,
  getTint,
  paintDot,
  paintRay,
  TURN,
  wave,
} from '@/components/scene/effects-scene'
import { fitFrame, getRose } from '@/components/scene/palace-frame'

const RAY_COUNT = 5

/**
 * Light through the rose window that slowly gets brighter and darker, on a transparent canvas inside
 * the container. For pages in front of the dark hall.
 */
export async function createWindowLight(container: HTMLElement): Promise<{ destroy(): void }> {
  // The light has no sharp edges, so a small canvas looks the same and costs much less.
  const { stage, addTexture, start } = await createEffectsScene(container, 0.5)
  const dot = addTexture(paintDot())
  const ray = addTexture(paintRay())

  const addSprite = (texture: typeof dot, tint: string) => {
    const sprite = new Sprite({ texture, anchor: 0.5, blendMode: 'add' })
    sprite.tint = getTint(tint)
    return stage.addChild(sprite)
  }
  const halo = addSprite(dot, 'crimson')
  const rays = Array.from({ length: RAY_COUNT }, (_, index) => {
    const sprite = addSprite(ray, index % 2 ? 'crimson' : 'candle')
    sprite.anchor.set(0.5, 0)
    return { sprite, lean: (index / (RAY_COUNT - 1) - 0.5) * 1.5, phase: index * 0.37 }
  })
  const glow = addSprite(dot, 'candle')

  return {
    destroy: start({
      resize(width, height) {
        const { frame, scale, left, top } = fitFrame(width, height)
        const rose = getRose(frame)
        const radius = rose.radius * scale
        halo.setSize(radius * 7)
        glow.setSize(radius * 3.4)
        for (const { sprite } of rays) sprite.setSize(radius * 1.1, height * 0.9)
        for (const sprite of [halo, glow, ...rays.map(({ sprite }) => sprite)])
          sprite.position.set(left + rose.x * scale, top + rose.y * scale)
      },
      draw(time) {
        // Two waves of different lengths, so the light does not repeat like a machine.
        const light = 0.65 * wave(time / 14) + 0.35 * wave(time / 6.1 + 0.3)
        halo.alpha = 0.08 + 0.3 * light
        glow.alpha = 0.06 + 0.4 * light
        for (const { sprite, lean, phase } of rays) {
          sprite.rotation = lean + Math.sin(time * 0.05 + phase * TURN) * 0.08
          sprite.alpha = (0.04 + 0.2 * light) * (0.4 + 0.6 * wave(time * 0.04 + phase))
        }
      },
    }),
  }
}
