import { memo } from 'react'

import {
  CARD_HEIGHT,
  CARD_WIDTH,
  FIGURES,
  getIndexRank,
  INDEX_SUIT,
  isFigure,
  isRedSuit,
  PIPS,
} from '@/components/cards/card-layout'
import { getCardPictureUrl } from '@/components/cards/card-pictures'
import { getSealId, Seal, SEALS, type SealId, type SealShape } from '@/components/cards/card-seals'
import { SuitMark } from '@/components/cards/suit-mark'
import { isAnySuit } from '@/content/enhancements'
import type { Card, Rank, Suit } from '@/engine'
import { cn } from '@/lib/utils'

/** In the order of the small suits of a Wild card. */
const suits: Suit[] = ['spades', 'hearts', 'clubs', 'diamonds']

/** Seals are at the bottom left, because the next card can cover the right side in a hand. */
const sealPlaces: Record<SealShape, string> = {
  round: 'translate(56 294) scale(0.92)',
  gem: 'translate(60 283) scale(0.99)',
}

interface CardFaceProps {
  card: Omit<Card, 'id'>
  /** Only a large rank and suit, for cards that are too small for the full face. */
  isCompact?: boolean
  className?: string
}

/**
 * The look of a card. The parent sets its width and accessible name, and the page needs `CardDefs`.
 */
export function CardFace({ card, isCompact = false, className }: CardFaceProps) {
  const isWild = isAnySuit(card)

  return (
    <span
      aria-hidden
      data-card-face
      className={cn(
        'block aspect-5/7 w-full rounded-card shadow-md',
        !isWild && isRedSuit(card.suit) ? 'text-suit-red' : 'text-card-ink',
        className,
      )}
    >
      {isCompact ? (
        <CompactDrawing rank={card.rank} suit={card.suit} />
      ) : (
        <CardDrawing
          rank={card.rank}
          suit={isWild ? undefined : card.suit}
          sealId={getSealId(card)}
        />
      )}
    </span>
  )
}

const svgProps = {
  viewBox: `0 0 ${CARD_WIDTH} ${CARD_HEIGHT}`,
  // The light of a seal goes over the edge of the card.
  className: 'block size-full overflow-visible',
}

interface CardDrawingProps {
  rank: Rank
  /** Missing on a Wild card, which has all of them. */
  suit: Suit | undefined
  sealId: SealId | undefined
}

/** Drawn again only when the card itself changes, not when it is selected or scored. */
const CardDrawing = memo(function CardDrawing({ rank, suit, sealId }: CardDrawingProps) {
  const shape = sealId && SEALS[sealId].shape

  return (
    <svg {...svgProps}>
      <use href="#card-base" />
      {shape === 'gem' && <use href="#card-awakening" />}
      {!suit ? (
        <use href="#card-wild" transform="translate(125 175) scale(0.86)" />
      ) : isFigure(rank) ? (
        <Figure rank={rank} suit={suit} />
      ) : (
        <Pips rank={rank} suit={suit} />
      )}
      <Corner rank={rank} suit={suit} />
      {/* Smaller, so it stays clear of the clothes of the slimes. */}
      <g transform={`translate(${CARD_WIDTH - 6} ${CARD_HEIGHT - 6}) rotate(180) scale(0.64)`}>
        <Corner rank={rank} suit={suit} />
      </g>
      {sealId && shape && (
        // A new seal gets new elements, so no animation of the old one goes on.
        <g key={sealId} data-seal={sealId}>
          <g transform={sealPlaces[shape]}>
            <Seal id={sealId} />
            <g data-seal-part="above" />
          </g>
          <g data-seal-part="card" />
        </g>
      )}
    </svg>
  )
})

const CompactDrawing = memo(function CompactDrawing({ rank, suit }: { rank: Rank; suit: Suit }) {
  return (
    <svg {...svgProps}>
      <rect
        x={5}
        y={5}
        width={CARD_WIDTH - 10}
        height={CARD_HEIGHT - 10}
        rx={8}
        fill="var(--card-face)"
        stroke="var(--gold)"
        strokeWidth={10}
      />
      {/* The Q of the font has a long tail on the right. */}
      <RankText rank={rank} x={rank === 'Q' ? 108 : 125} y={160} size={rank === 'Q' ? 125 : 145} />
      <SuitMark suit={suit} x={125} y={248} size={120} />
    </svg>
  )
})

interface RankTextProps {
  rank: Rank
  x: number
  /** The line that the text stands on. */
  y: number
  size: number
}

function RankText({ rank, x, y, size }: RankTextProps) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fill="currentColor"
      fontSize={size}
      // The only rank with two characters must not be wider than the others.
      {...(rank === '10' && { textLength: size * 0.86, lengthAdjust: 'spacingAndGlyphs' })}
      className="font-heading font-extrabold"
    >
      {rank}
    </text>
  )
}

function Corner({ rank, suit }: Pick<CardDrawingProps, 'rank' | 'suit'>) {
  return (
    <>
      <RankText rank={rank} {...getIndexRank(rank)} />
      {suit ? <SuitMark suit={suit} {...INDEX_SUIT} /> : <FourSuits />}
    </>
  )
}

/** The index of a Wild card, in two rows. */
function FourSuits() {
  return suits.map((suit, index) => (
    <SuitMark
      key={suit}
      suit={suit}
      x={INDEX_SUIT.x + (index % 2 ? 13.5 : -13.5)}
      y={INDEX_SUIT.y + (index < 2 ? -13 : 15)}
      size={25}
      fill={isRedSuit(suit) ? 'var(--suit-red)' : 'var(--card-ink)'}
    />
  ))
}

function Pips({ rank, suit }: { rank: keyof typeof PIPS; suit: Suit }) {
  const { rows, size, rowGap, columnGap } = PIPS[rank]
  return rows.flatMap((count, row) =>
    Array.from({ length: count }, (_, column) => (
      <SuitMark
        key={`${row}-${column}`}
        suit={suit}
        x={CARD_WIDTH / 2 + (column - (count - 1) / 2) * columnGap}
        y={CARD_HEIGHT / 2 + (row - (rows.length - 1) / 2) * rowGap}
        size={size}
      />
    )),
  )
}

function Figure({ rank, suit }: { rank: keyof typeof FIGURES; suit: Suit }) {
  const { emblem, ...place } = FIGURES[rank]
  return (
    <>
      <image href={getCardPictureUrl(rank === 'A' ? rank : `${rank}-${suit}`)} {...place} />
      {emblem && (
        <SuitMark
          suit={suit}
          x={emblem.x}
          y={emblem.y}
          size={emblem.size}
          fill={emblem.isGold ? 'var(--gold)' : undefined}
        />
      )}
    </>
  )
}
