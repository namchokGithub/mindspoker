import type { ReactNode } from 'react'

import { GEM_FACE_PATH, getStarPath, getSwirlPath } from '@/components/cards/card-shapes'
import { getEnhancement, type EnhancementId } from '@/content/enhancements'
import { getEvolution, type EvolutionId } from '@/content/evolutions'
import type { Card } from '@/engine'

export type SealId = EnhancementId | `evolution-${EvolutionId}`

/** Round for a special card and a gem for an evolved one, so color is not the only sign. */
export type SealShape = 'round' | 'gem'

/** The animations of the seals. They are in `play-seal.ts`. */
export type SealPlay =
  | 'scalePulse'
  | 'energyFlash'
  | 'gemSparkle'
  | 'doublePulse'
  | 'gradientShimmer'
  | 'crownRise'
  | 'twinFlow'
  | 'watchfulShield'
  | 'royalCoins'

interface SealDesign {
  shape: SealShape
  /** The colors behind the glyph, from its middle to the rim. */
  enamel: readonly [string, string]
  glyph: ReactNode
  play: SealPlay
}

/** The colors that the glyphs share. They belong to the artwork, so they are not theme tokens. */
const IVORY = '#fbe8c6'
const GOLD = '#e6bd78'
const VIOLET = '#7b35b8'
const LILAC = '#d9b4ff'

const EVOLUTION_ENAMEL = ['#6f35a5', '#230f3d'] as const

/** Copies of a shape around the middle. */
function Turned({ count, children }: { count: number; children: ReactNode }) {
  return Array.from({ length: count }, (_, index) => (
    <g key={index} transform={`rotate(${(index * 360) / count})`}>
      {children}
    </g>
  ))
}

function VioletGem({ y, width, height }: { y: number; width: number; height: number }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <path d={`M0 ${-height}L${width} 0L0 ${height}L${-width} 0Z`} fill={VIOLET} />
      <path d={`M0 ${-height}V0H${-width}Z`} fill={LILAC} />
      <path d={`M0 ${-height}L${width} 0H0Z`} fill="#a866e0" />
    </g>
  )
}

const cupHandle = <path d="M-15-22C-34-26-38-2-11 5L-12 0C-29-6-28-20-15-17Z" fill={GOLD} />

/** One entry for each effect that a card can have. Glyphs are around 0, in a circle of about 38. */
export const SEALS: Record<SealId, SealDesign> = {
  bonus: {
    shape: 'round',
    enamel: ['#7d552f', '#2a1a14'],
    play: 'scalePulse',
    glyph: (
      <>
        <Turned count={4}>
          <path
            d="M-4.5 0Q-2-8-4-13Q-8-18-10.5-21Q-3-26 0-35Q3-26 10.5-21Q8-18 4-13Q2-8 4.5 0Z"
            fill={IVORY}
          />
          <path d="M0 0V-35Q3-26 10.5-21Q8-18 4-13Q2-8 4.5 0Z" fill={GOLD} />
        </Turned>
        <path d="M0-9L9 0L0 9L-9 0Z" fill="#a8672c" stroke={IVORY} strokeWidth={2} />
      </>
    ),
  },
  power: {
    shape: 'round',
    enamel: ['#8f2b4c', '#2c1428'],
    play: 'energyFlash',
    glyph: (
      <>
        <path
          d="M9-34Q-5-14-24 5Q-13 3-5 5Q-7 18-13 34Q8 14 26-7Q15-6 6-8Q6-20 9-34Z"
          fill={IVORY}
        />
        <path
          d="M9-34Q6-20 6-8Q15-6 26-7Q8 14-13 34Q-3 14 3-1Q-4-2-10-1Q2-16 9-34Z"
          fill="#f3b98a"
        />
      </>
    ),
  },
  crystal: {
    shape: 'round',
    enamel: ['#3b7480', '#1c2036'],
    play: 'gemSparkle',
    glyph: (
      <>
        <path d="M0-35L21-15L16 13L0 35L-16 13L-21-15Z" fill="#2f7f88" />
        <path d="M0-35L-9-12L-21-15Z" fill="#a9e4df" />
        <path d="M0-35L9-12H-9Z" fill={IVORY} />
        <path d="M0-35L21-15L9-12Z" fill="#7cc8c8" />
        <path d="M-21-15L-9-12L-7 12L-16 13Z" fill="#6bb9bb" />
        <path d="M-9-12H9L7 12L0 6L-7 12Z" fill="#c8f0e8" />
        <path d="M9-12L21-15L16 13L7 12Z" fill="#43969d" />
        <path d="M-16 13L-7 12L0 35Z" fill="#4aa3a8" />
        <path d="M-7 12L0 6L7 12L0 35Z" fill="#8fd6d2" />
      </>
    ),
  },
  echo: {
    shape: 'round',
    enamel: ['#5b4391', '#231637'],
    play: 'doublePulse',
    glyph: (
      <>
        <Turned count={2}>
          <path
            d={getSwirlPath({ reach: [17, 29], turn: [200, 338], width: 7.5, barb: 8.5, tip: 30 })}
            fill={IVORY}
          />
          <path
            d={getSwirlPath({ reach: [5, 17], turn: [20, 190], width: 5.5, tip: 34 })}
            fill="#c3a6f0"
          />
        </Turned>
        <path d={getStarPath(0, 0, 8, 13, 0.2)} fill={GOLD} />
      </>
    ),
  },
  wild: {
    shape: 'round',
    enamel: ['#8a4a78', '#2a1a3a'],
    play: 'gradientShimmer',
    glyph: (
      <>
        <path d={getStarPath(0, 0, 35, 35, 0.2)} fill={IVORY} />
        <path d={getStarPath(0, 0, 22, 22, 0.26)} fill="url(#card-jewel)" />
      </>
    ),
  },
  'evolution-power': {
    shape: 'gem',
    enamel: EVOLUTION_ENAMEL,
    play: 'crownRise',
    glyph: (
      <>
        <path d="M-23 14L-30-14Q-22-5-14-3Q-5-12 0-29Q5-12 14-3Q22-5 30-14L23 14Z" fill={IVORY} />
        <path d="M0-29Q5-12 14-3Q22-5 30-14L23 14H0Z" fill={GOLD} />
        <path d="M-23 17H23L21 25H-21Z" fill={IVORY} />
        <path d="M0 17H23L21 25H0Z" fill={GOLD} />
        <circle cx={-30} cy={-16} r={3.6} fill={IVORY} />
        <circle cx={30} cy={-16} r={3.6} fill={GOLD} />
        <circle cy={-31} r={3.6} fill={IVORY} />
        <VioletGem y={2} width={6} height={9} />
      </>
    ),
  },
  'evolution-resonance': {
    shape: 'gem',
    enamel: EVOLUTION_ENAMEL,
    play: 'twinFlow',
    glyph: (
      <>
        <path
          d="M2 36C-22 31-39 14-31-5C-27-14-20-19-20-31C-12-20-17-11-22-3C-29 10-18 25 2 36Z"
          fill={IVORY}
        />
        <path
          d="M-2 36C22 31 39 14 31-5C27-14 20-19 20-31C12-20 17-11 22-3C29 10 18 25-2 36Z"
          fill={GOLD}
        />
        <path d="M0-36L-13-9L-9 9L0 26Z" fill="#d3a6fa" />
        <path d="M0-36L13-9L9 9L0 26Z" fill="#9a55d6" />
        <path d="M0-36L-13-9L-4-6Z" fill={IVORY} />
        <path d="M0-36L13-9L4-6L-4-6Z" fill="#e9cdff" />
        <path d="M-4-6H4L3 10L0 26L-3 10Z" fill={IVORY} />
      </>
    ),
  },
  'evolution-vigil': {
    shape: 'gem',
    enamel: EVOLUTION_ENAMEL,
    play: 'watchfulShield',
    glyph: (
      <>
        <path d="M0-35Q13-27 28-26C30-2 22 21 0 36C-22 21-30-2-28-26Q-13-27 0-35Z" fill={IVORY} />
        <path d="M0-35Q13-27 28-26C30-2 22 21 0 36Z" fill={GOLD} />
        <path d="M0-28Q11-22 22-21C23-2 17 17 0 29C-17 17-23-2-22-21Q-11-22 0-28Z" fill="#2a1145" />
        <g data-seal-part="eye" className="origin-center [transform-box:fill-box]">
          <path d="M-21-1Q0-23 21-1Q0 19-21-1Z" fill={IVORY} />
          <circle cy={-1.5} r={8.5} fill={VIOLET} />
          <circle cy={-1.5} r={3.8} fill="#1a0a2c" />
          <circle cx={-2.6} cy={-4.5} r={1.9} fill={IVORY} />
        </g>
      </>
    ),
  },
  'evolution-tribute': {
    shape: 'gem',
    enamel: EVOLUTION_ENAMEL,
    play: 'royalCoins',
    glyph: (
      <>
        {cupHandle}
        <g transform="scale(-1 1)">{cupHandle}</g>
        <path d="M-18-26H18C19-4 13 7 4 11L3 19H-3L-4 11C-13 7-19-4-18-26Z" fill={IVORY} />
        <path d="M0-26H18C19-4 13 7 4 11L3 19H0Z" fill={GOLD} />
        <path d="M-20-31H20V-25H-20Z" fill={IVORY} />
        <path d="M0-31H20V-25H0Z" fill={GOLD} />
        <path d="M-3 18H3Q4 24 14 26V32H-14V26Q-4 24-3 18Z" fill={IVORY} />
        <path d="M0 18H3Q4 24 14 26V32H0Z" fill={GOLD} />
        <VioletGem y={-11} width={6.5} height={9.5} />
      </>
    ),
  },
}

/** The seal of what makes a card special or evolved. A card never has both. */
export function getSealId({
  enhancementId,
  evolutionId,
}: Pick<Card, 'enhancementId' | 'evolutionId'>): SealId | undefined {
  if (enhancementId) return getEnhancement(enhancementId).id
  if (evolutionId) return `evolution-${getEvolution(evolutionId).id}`
  return undefined
}

/**
 * The seal of an effect, around 0 and about 100 wide. It needs `CardDefs` on the page. The empty
 * groups are for `playSeal`, which adds shapes to them while it plays.
 */
export function Seal({ id }: { id: SealId }) {
  const { shape, glyph } = SEALS[id]

  return (
    <>
      <g data-seal-part="behind" />
      <g data-seal-part="face" className="origin-center [transform-box:fill-box]">
        <use href={`#card-rim-${shape}`} />
        {shape === 'gem' ? (
          <>
            <path d={GEM_FACE_PATH} fill={`url(#card-enamel-${id})`} />
            <use href="#card-facets" />
          </>
        ) : (
          <>
            <circle r={38} fill={`url(#card-enamel-${id})`} />
            <path
              d="M-35-6A35.5 35.5 0 0 1 35-6C20-16-20-16-35-6Z"
              fill="url(#card-gloss)"
              opacity={0.45}
            />
          </>
        )}
        <g data-seal-part="under" />
        <g data-seal-part="glyph" className="origin-center [transform-box:fill-box]">
          {glyph}
        </g>
      </g>
    </>
  )
}
