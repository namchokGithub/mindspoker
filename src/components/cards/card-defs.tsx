import type { ReactNode } from 'react'

import { CARD_HEIGHT, CARD_WIDTH } from '@/components/cards/card-layout'
import { SEALS } from '@/components/cards/card-seals'
import {
  GEM_FACE_PATH,
  GEM_PATH,
  getStarPath,
  LILY_LINES_PATH,
  LILY_PETALS_PATH,
} from '@/components/cards/card-shapes'
import { SuitMark } from '@/components/cards/suit-mark'

type Stops = readonly (readonly [color: string, offset?: number, opacity?: number])[]

const Stops = ({ of }: { of: Stops }) =>
  of.map(([color, offset = 0, opacity], index) => (
    <stop key={index} offset={offset} stopColor={color} stopOpacity={opacity} />
  ))

/** From the top left to the bottom right. */
const Sheen = ({ id, stops }: { id: string; stops: Stops }) => (
  <linearGradient id={id} x2={1} y2={1}>
    <Stops of={stops} />
  </linearGradient>
)

/** The colors of the ring of a Wild card, which run into each other. */
const JEWELS = ['#e0607e', '#e9a14f', '#4fb39a', '#5b8fd6', '#8f68cf']
const RING_PARTS = 30
const RING_RADIUS = 80

function JewelRing() {
  const getPoint = (turn: number) => {
    const angle = turn * Math.PI * 2
    return `${(RING_RADIUS * Math.cos(angle)).toFixed(1)} ${(RING_RADIUS * Math.sin(angle)).toFixed(1)}`
  }
  return Array.from({ length: RING_PARTS }, (_, index) => {
    const place = (index / RING_PARTS) * JEWELS.length
    const jewel = Math.floor(place)
    const next = JEWELS[(jewel + 1) % JEWELS.length]
    // A little longer than its part, so no line shows between two parts.
    const start = getPoint((index - 0.05) / RING_PARTS)
    const end = getPoint((index + 1.05) / RING_PARTS)
    return (
      <path
        key={index}
        d={`M${start}A${RING_RADIUS} ${RING_RADIUS} 0 0 1 ${end}`}
        stroke={`color-mix(in oklab, ${JEWELS[jewel]}, ${next} ${Math.round((place - jewel) * 100)}%)`}
      />
    )
  })
}

/** The lines from the top and the right side to the lily in the corner. */
function HalfFrame() {
  return (
    <g transform="scale(0.1)" fill="var(--card-line)" fillRule="evenodd">
      <path d={LILY_PETALS_PATH} fill="var(--card-face)" />
      <path d={LILY_LINES_PATH} />
    </g>
  )
}

/** Thin, because it is behind the suits and the pictures. */
function MagicCircle() {
  return (
    <g
      transform={`translate(${CARD_WIDTH / 2} ${CARD_HEIGHT / 2})`}
      fill="none"
      stroke="var(--gold)"
    >
      <circle r={92} />
      <circle r={107} strokeOpacity={0.7} />
      <path
        d={
          getStarPath(0, -99, 9, 21) +
          getStarPath(0, 99, 9, 21) +
          getStarPath(-99, 0, 12) +
          getStarPath(99, 0, 12)
        }
        fill="var(--card-face)"
        stroke="var(--card-line)"
      />
    </g>
  )
}

function Rim({ id, children }: { id: string; children: ReactNode }) {
  return (
    <g id={id} fill="#e8c888" stroke="#5e3f16">
      {children}
    </g>
  )
}

/**
 * The parts that all cards and seals share. A page with cards needs this once. It has no size,
 * because gradients do not work inside an element with `display: none`.
 */
export function CardDefs() {
  return (
    <svg aria-hidden width={0} height={0} className="absolute">
      <defs>
        <radialGradient id="card-paper" cy={0.45} r={0.75}>
          <Stops
            of={[
              ['var(--card-face)', 0.35],
              ['var(--card-face-mid)', 0.8],
              ['var(--card-face-edge)', 1],
            ]}
          />
        </radialGradient>
        <clipPath id="card-outline">
          <rect width={CARD_WIDTH} height={CARD_HEIGHT} rx={12} />
        </clipPath>
        <g id="card-base">
          <rect width={CARD_WIDTH} height={CARD_HEIGHT} rx={12} fill="url(#card-paper)" />
          <g fill="none" stroke="var(--gold)">
            <rect x={1} y={1} width={248} height={348} rx={11} strokeWidth={2} />
            <rect x={8} y={8} width={234} height={334} rx={7} strokeWidth={1.8} />
          </g>
          <MagicCircle />
          <HalfFrame />
          <g transform={`rotate(180 ${CARD_WIDTH / 2} ${CARD_HEIGHT / 2})`}>
            <HalfFrame />
          </g>
        </g>
        <g id="card-awakening">
          <rect
            x={4}
            y={4}
            width={242}
            height={342}
            rx={9}
            fill="none"
            stroke="#9a6be0"
            strokeWidth={7}
          />
          <path d={getStarPath(125, 15, 26, 14, 0.3)} fill="#b58cf2" stroke="var(--card-line)" />
        </g>
        <g id="card-wild">
          <g fill="none" strokeWidth={13} opacity={0.9}>
            <JewelRing />
          </g>
          <g fill="none" stroke="var(--card-line)" strokeWidth={1.6}>
            <circle r={74} />
            <circle r={86} />
          </g>
          {[0, 90, 180, 270].map((degrees) => (
            <path
              key={degrees}
              transform={`rotate(${degrees})`}
              d="M0 0C-10-16-38-24-38-48C-38-68-11-72 0-96C11-72 38-68 38-48C38-24 10-16 0 0Z"
              fill="var(--card-face)"
              stroke="var(--card-line)"
              strokeWidth={2.2}
            />
          ))}
          <path
            d={getStarPath(0, 0, 30, 30, 0.2)}
            fill="var(--gold)"
            stroke="var(--card-line)"
            strokeWidth={1.2}
          />
          <SuitMark suit="spades" x={0} y={-52} size={42} fill="var(--card-ink)" />
          <SuitMark suit="hearts" x={-52} y={0} size={38} fill="var(--suit-red)" />
          <SuitMark suit="diamonds" x={52} y={0} size={40} fill="var(--suit-red)" />
          <SuitMark suit="clubs" x={0} y={52} size={40} fill="var(--card-ink)" />
        </g>

        {Object.entries(SEALS).map(([id, { enamel }]) => (
          <radialGradient key={id} id={`card-enamel-${id}`} cy={0.46} r={0.56}>
            <Stops of={[[enamel[0]], [enamel[1], 1]]} />
          </radialGradient>
        ))}
        <linearGradient id="card-gloss" x2={0} y2={1}>
          <Stops
            of={[
              ['white', 0, 0.42],
              ['white', 1, 0.03],
            ]}
          />
        </linearGradient>
        <Sheen id="card-jewel" stops={[['#e58bb4'], ['#b294dc', 0.5], ['#7fb4d8', 1]]} />
        <Rim id="card-rim-round">
          <circle r={49} fill="#9a733d" />
          <circle r={45.5} stroke="none" />
          <circle
            r={42.3}
            fill="none"
            stroke="#8a6330"
            strokeWidth={1.5}
            strokeDasharray="1.5 3.4"
          />
          <circle r={39.3} fill="#8a6330" stroke="none" />
        </Rim>
        <Rim id="card-rim-gem">
          <path
            d={
              getStarPath(0, -48, 8, 11, 0.32) +
              getStarPath(-44, 0, 11, 8, 0.32) +
              getStarPath(44, 0, 11, 8, 0.32) +
              getStarPath(0, 48, 8, 11, 0.32)
            }
          />
          <path d={GEM_PATH} fill="#9a733d" strokeWidth={1.2} strokeLinejoin="round" />
          <path d={GEM_PATH} stroke="none" transform="scale(0.935)" />
          <path
            d={GEM_PATH}
            fill="none"
            stroke="#8a6330"
            strokeWidth={1.5}
            strokeDasharray="1.5 3.4"
            transform="scale(0.885)"
          />
          <path d={GEM_FACE_PATH} fill="#8a6330" stroke="none" transform="scale(1.02)" />
        </Rim>
        <g id="card-facets">
          <path
            d="M0-43L26.5-29L12-14ZM39 0L26.5 29L16 8ZM0 43L-26.5 29L-10 15ZM-39 0L-26.5-29L-15-9Z"
            fill="#c58bff"
            opacity={0.28}
          />
          <path
            d="M0-43L-26.5-29L-15-9L12-14ZM26.5-29L39 0L16 8L12-14Z"
            fill="#c58bff"
            opacity={0.12}
          />
          <path
            d="M26.5 29L0 43L-10 15L16 8ZM-26.5 29L-39 0L-15-9L-10 15Z"
            fill="#12051f"
            opacity={0.3}
          />
        </g>

        {/* The rest is only for the animations of the seals. */}
        <radialGradient id="card-halo">
          <Stops
            of={[
              ['#fff0c4', 0, 0.95],
              ['#ffd27a', 0.38, 0.6],
              ['#a45cf0', 0.68, 0.4],
              ['#a45cf0', 1, 0],
            ]}
          />
        </radialGradient>
        <Sheen
          id="card-ward"
          stops={[
            ['#fff0c4', 0, 0.75],
            ['#b57cf2', 0.45, 0.5],
            ['#f0c060', 1, 0.65],
          ]}
        />
        <Sheen id="card-coin" stops={[['#fff0c4'], ['#ecc067', 0.5], ['#a8722a', 1]]} />
        <linearGradient id="card-shimmer">
          <Stops
            of={[
              ['#e0607e', 0, 0],
              ['#e0607e', 0.25, 0.55],
              ['#e9a14f', 0.42, 0.6],
              ['#fffbe8', 0.55, 0.85],
              ['#4fb39a', 0.68, 0.6],
              ['#7a7fe0', 0.82, 0.55],
              ['#8f68cf', 1, 0],
            ]}
          />
        </linearGradient>
      </defs>
    </svg>
  )
}
