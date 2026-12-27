import { onCircle, panes, PETALS } from '@/components/scene/rose-panes'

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
