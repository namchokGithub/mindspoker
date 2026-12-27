/** The points of a circle around 0,0. Angles are in turns, starting at the top. */
export function onCircle(radius: number, turn: number): string {
  const angle = (turn - 0.25) * Math.PI * 2
  return `${(Math.cos(angle) * radius).toFixed(2)} ${(Math.sin(angle) * radius).toFixed(2)}`
}

export const PETALS = 12

/** A petal with a round tip, pointing away from the middle. */
function getPetal(turn: number, inner: number, outer: number, halfWidth: number): string {
  const tip = outer * Math.sin(halfWidth * Math.PI * 2)
  return `M${onCircle(inner, turn - halfWidth * 0.55)}L${onCircle(outer, turn - halfWidth)}A${tip} ${tip} 0 0 1 ${onCircle(outer, turn + halfWidth)}L${onCircle(inner, turn + halfWidth * 0.55)}Z`
}

interface Pane {
  path: string
  /** The name of a theme token. */
  color: string
  opacity: number
}

/** Real glass is uneven, so no two neighbors let through the same amount of light. */
const UNEVEN = [1, 0.78, 0.92, 0.7, 0.86]

/** The colored glass of the rose window, in a circle with a radius of 100 around 0,0. */
export const panes: Pane[] = Array.from({ length: PETALS }, (_, index) => {
  const turn = index / PETALS
  const between = turn + 0.5 / PETALS
  const opacity = UNEVEN[index % UNEVEN.length]
  const roundel = (at: number, radius: number, size: number) =>
    `M${onCircle(radius + size, at)}A${size} ${size} 0 1 1 ${onCircle(radius - size, at)}A${size} ${size} 0 1 1 ${onCircle(radius + size, at)}Z`
  return [
    { path: getPetal(between, 19, 34, 0.031), color: 'candle', opacity },
    { path: getPetal(turn, 46, 62, 0.034), color: index % 2 ? 'crimson' : 'primary', opacity },
    { path: getPetal(turn, 48, 57, 0.017), color: 'candle', opacity: opacity * 0.65 },
    { path: roundel(between, 55, 2.6), color: 'arcane', opacity },
    { path: roundel(between, 72.5, 4.6), color: 'candle', opacity },
    { path: roundel(turn, 89, 6), color: index % 3 ? 'candle' : 'arcane', opacity },
    { path: roundel(between, 89, 7), color: 'crimson', opacity },
  ]
}).flat()
