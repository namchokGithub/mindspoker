import { Sprite, type Container, type Texture } from 'pixi.js'

import { createContext, paintSpot, TURN } from '@/components/scene/effects-scene'

/** Goes from 0 to 1 between two times. */
export const ramp = (time: number, from: number, to: number) =>
  Math.min(Math.max((time - from) / (to - from), 0), 1)
export const easeOut = (part: number) => 1 - (1 - part) ** 3

export const getMiddle = ({ x, y, width, height }: DOMRect) => ({
  x: x + width / 2,
  y: y + height / 2,
})
/** The Pixi color of `#RRGGBB`. */
export const getHexTint = (color: string) => parseInt(color.slice(1), 16)
export const pick = <T>(items: T[]) => items[Math.floor(Math.random() * items.length)]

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
export function paintStar(): CanvasRenderingContext2D {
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
export function paintSpark(): CanvasRenderingContext2D {
  const context = createContext(64, 64)
  paintSpot(context, 32, 32, 32, 0.8)
  context.fillStyle = context.shadowColor = 'white'
  context.shadowBlur = 6
  context.beginPath()
  context.arc(32, 32, 9, 0, TURN)
  context.fill()
  return context
}

/** Sprites that each live for a short time, for effects that start and end. */
export function createParticles(stage: Container) {
  const particles: Particle[] = []
  let time = 0
  let busyUntil = 0

  return {
    /** Returns a function that shows the next sprite of the pool. */
    addPool(count: number) {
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
    },
    /** Shows the particles at a time in seconds. */
    draw(now: number) {
      time = now
      for (const { sprite, bornAt, endsAt, move } of particles) {
        sprite.visible = time >= bornAt && time < endsAt
        if (sprite.visible) move(time - bornAt)
      }
    },
    isIdle: () => time >= busyUntil,
  }
}
