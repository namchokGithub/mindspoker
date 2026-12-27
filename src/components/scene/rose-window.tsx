/** The points of a circle around 0,0. Angles are in turns, starting at the top. */
function onCircle(radius: number, turn: number): string {
  const angle = (turn - 0.25) * Math.PI * 2
  return `${(Math.cos(angle) * radius).toFixed(2)} ${(Math.sin(angle) * radius).toFixed(2)}`
}

const PETALS = 12

/** A petal with a round tip, pointing away from the middle. */
function getPetal(turn: number, inner: number, outer: number, halfWidth: number): string {
  const tip = outer * Math.sin(halfWidth * Math.PI * 2)
  return `M${onCircle(inner, turn - halfWidth * 0.55)}L${onCircle(outer, turn - halfWidth)}A${tip} ${tip} 0 0 1 ${onCircle(outer, turn + halfWidth)}L${onCircle(inner, turn + halfWidth * 0.55)}Z`
}

interface Pane {
  path: string
  color: string
  opacity: number
}

/** Real glass is uneven, so no two neighbors let through the same amount of light. */
const UNEVEN = [1, 0.78, 0.92, 0.7, 0.86]

const panes: Pane[] = Array.from({ length: PETALS }, (_, index) => {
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

const tracery = panes.map((pane) => pane.path).join('')
/** Lead lines across the large petals. */
const leading = Array.from({ length: PETALS }, (_, index) => {
  const turn = index / PETALS
  return `M${onCircle(46, turn)}L${onCircle(75, turn)}`
}).join('')

export function RoseWindow({ x, y, radius }: { x: number; y: number; radius: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${radius / 100})`}>
      <defs>
        <radialGradient id="rose-light">
          <stop offset={0.15} stopColor="var(--gold-light)" stopOpacity={0.55} />
          <stop offset={0.6} stopColor="var(--candle)" stopOpacity={0.14} />
          <stop offset={1} stopColor="var(--candle)" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle r={99} fill="var(--hall-shadow)" />
      {panes.map(({ path, color, opacity }) => (
        <path key={path} d={path} fill={`var(--${color})`} fillOpacity={opacity} />
      ))}
      <circle r={97} fill="url(#rose-light)" />
      <path d={leading} fill="none" stroke="var(--hall-shadow)" strokeWidth={0.9} />
      <g fill="none">
        <path d={tracery} stroke="var(--gold-deep)" strokeWidth={1.7} />
        <path d={tracery} stroke="var(--gold)" strokeWidth={0.5} />
        {[43, 79.5].map((ring) => (
          <circle key={ring} r={ring} stroke="var(--gold-deep)" strokeWidth={1.6} />
        ))}
        <circle r={100} stroke="var(--hall-shadow)" strokeWidth={11} />
        <circle r={101} stroke="var(--gold-deep)" strokeWidth={7} />
        <circle r={98} stroke="var(--gold)" strokeWidth={1.4} />
        <circle r={104.5} stroke="var(--gold)" strokeWidth={1.2} />
      </g>
      <circle r={16} fill="var(--arcane)" fillOpacity={0.7} />
      <circle r={16} fill="none" stroke="var(--gold)" strokeWidth={1.6} />
    </g>
  )
}
