import type { PalaceFrame } from '@/components/scene/palace-frame'
import { suitPaths } from '@/components/scene/suit-paths'
import type { Suit } from '@/engine'

interface TableCard {
  /** Distance from the middle of the table. */
  x: number
  /** Distance below the far edge of the table. */
  y: number
  turn: number
  /** Cards without a suit lie face down. */
  suit?: Suit
}

const tableCards: Record<PalaceFrame['id'], { size: number; cards: TableCard[] }> = {
  wide: {
    size: 1.25,
    cards: [
      { x: -585, y: 122, turn: -38 },
      { x: -540, y: 96, turn: -20 },
      { x: -478, y: 82, turn: -2, suit: 'spades' },
      { x: -408, y: 84, turn: 16, suit: 'hearts' },
      { x: 402, y: 92, turn: -24, suit: 'diamonds' },
      { x: 520, y: 84, turn: 12 },
      { x: 604, y: 112, turn: 34, suit: 'clubs' },
    ],
  },
  tall: {
    size: 0.9,
    cards: [
      { x: -196, y: 62, turn: -26 },
      { x: -150, y: 44, turn: -6, suit: 'spades' },
      { x: 150, y: 46, turn: 10, suit: 'hearts' },
      { x: 200, y: 66, turn: 32 },
    ],
  },
}

/** The velvet table at the bottom of the view, where the viewer stands. */
export function PalaceTable({ frame }: { frame: PalaceFrame }) {
  const { id, width, table } = frame
  const { size, cards } = tableCards[id]
  const velvet = `table-${id}-velvet`
  const light = `table-${id}-light`
  const ring = { rx: table.radiusX, ry: table.radiusY }
  const inlay = { rx: table.radiusX - 46, ry: table.radiusY - 24 }

  return (
    <g transform={`translate(${width / 2} ${table.y + table.radiusY})`}>
      <defs>
        <radialGradient id={velvet} cx="0.5" cy="0.12" r="0.62">
          <stop offset={0} stopColor="var(--crimson)" />
          <stop offset={0.45} stopColor="var(--felt)" />
          <stop offset={1} stopColor="var(--felt-edge)" />
        </radialGradient>
        <radialGradient id={light}>
          <stop offset={0} stopColor="var(--candle)" stopOpacity={0.5} />
          <stop offset={1} stopColor="var(--candle)" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse {...ring} cy={-14} fill="var(--hall-shadow)" fillOpacity={0.55} />
      <ellipse {...ring} fill="var(--gold-deep)" />
      <ellipse {...ring} fill="none" stroke="var(--gold)" strokeWidth={2.5} />
      <ellipse
        rx={ring.rx - 16}
        ry={ring.ry - 9}
        fill={`url(#${velvet})`}
        stroke="var(--gold-light)"
        strokeWidth={1.5}
      />
      <g fill="none" stroke="var(--gold)">
        <ellipse {...inlay} strokeOpacity={0.55} strokeWidth={2} />
        <ellipse rx={inlay.rx - 12} ry={inlay.ry - 6} strokeOpacity={0.35} />
      </g>
      {cards.map((card) => (
        <g
          key={card.x}
          transform={`translate(${card.x} ${card.y - table.radiusY}) scale(${size} ${size * 0.5}) rotate(${card.turn})`}
        >
          <circle r={110} fill={`url(#${light})`} />
          <rect
            x={-35}
            y={-44}
            width={78}
            height={108}
            rx={8}
            fill="var(--hall-shadow)"
            fillOpacity={0.6}
          />
          <CardDrawing suit={card.suit} />
        </g>
      ))}
    </g>
  )
}

function CardDrawing({ suit }: { suit?: Suit }) {
  const isRed = suit === 'hearts' || suit === 'diamonds'
  const ink = isRed ? 'var(--suit-red)' : 'var(--card-ink)'

  if (!suit) {
    return (
      <>
        <rect
          x={-38}
          y={-53}
          width={76}
          height={106}
          rx={8}
          fill="var(--felt-edge)"
          stroke="var(--gold)"
          strokeWidth={2.5}
        />
        <g fill="none" stroke="var(--gold)">
          <rect x={-31} y={-46} width={62} height={92} rx={4} strokeWidth={1.5} />
          <path d="M0-34L22 0 0 34-22 0ZM0-24V24M-15 0H15" strokeWidth={2} />
          <circle r={12} fill="var(--crimson)" strokeWidth={2} />
        </g>
      </>
    )
  }
  return (
    <>
      <rect
        x={-38}
        y={-53}
        width={76}
        height={106}
        rx={8}
        fill="var(--card-face)"
        stroke="var(--card-edge)"
        strokeWidth={2.5}
      />
      <rect x={-32} y={-47} width={64} height={94} rx={4} fill="none" stroke="var(--card-edge)" />
      <g fill={ink}>
        <path d={suitPaths[suit]} transform="translate(-22 -22) scale(1.83)" />
        <path d={suitPaths[suit]} transform="translate(-29 -44) scale(0.6)" />
        <path d={suitPaths[suit]} transform="rotate(180) translate(-29 -44) scale(0.6)" />
      </g>
    </>
  )
}
