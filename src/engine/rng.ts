import type { GameState, RngState } from './types'

type RngStream = keyof GameState['rng']

const WARM_UP_ROUNDS = 12

/** cyrb128: hashes text into four unsigned 32-bit integers. */
function hashText(text: string): RngState {
  let h1 = 1779033703
  let h2 = 3144134277
  let h3 = 1013904242
  let h4 = 2773480762
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i)
    h1 = h2 ^ Math.imul(h1 ^ code, 597399067)
    h2 = h3 ^ Math.imul(h2 ^ code, 2869860233)
    h3 = h4 ^ Math.imul(h3 ^ code, 951274213)
    h4 = h1 ^ Math.imul(h4 ^ code, 2716044179)
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067)
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233)
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213)
  h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179)
  h1 ^= h2 ^ h3 ^ h4
  h2 ^= h1
  h3 ^= h1
  h4 ^= h1
  return [h1 >>> 0, h2 >>> 0, h3 >>> 0, h4 >>> 0]
}

/** sfc32: returns an unsigned 32-bit integer and the next state. */
function nextUint32([a, b, c, d]: RngState): { value: number; rng: RngState } {
  const value = (a + b + d) >>> 0
  const rotated = (c << 21) | (c >>> 11)
  return {
    value,
    rng: [(b ^ (b >>> 9)) >>> 0, (c + (c << 3)) >>> 0, (rotated + value) >>> 0, (d + 1) >>> 0],
  }
}

/** Each stream is independent, so using one never changes the results of another. */
export function createRngState(seed: string, stream: RngStream): RngState {
  let rng = hashText(`${stream}:${seed}`)
  for (let i = 0; i < WARM_UP_ROUNDS; i++) rng = nextUint32(rng).rng
  return rng
}

/** Fisher-Yates shuffle that leaves its inputs unchanged. */
export function shuffle<T>(items: readonly T[], rng: RngState): { items: T[]; rng: RngState } {
  const shuffled = [...items]
  let current = rng
  for (let i = shuffled.length - 1; i > 0; i--) {
    const next = nextUint32(current)
    current = next.rng
    const j = Math.floor((next.value / 2 ** 32) * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return { items: shuffled, rng: current }
}
