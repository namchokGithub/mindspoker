import { ChevronDown } from 'lucide-react'
import { useId, useState } from 'react'

import { MiniCards } from '@/components/cards/mini-cards'
import { ARCANE_GRADIENTS } from '@/components/scene/arcane-gradients'
import {
  getActiveRules,
  getHandBase,
  type Card,
  type GameState,
  type PokerHandType,
  type Rank,
  type Suit,
} from '@/engine'
import { CompendiumScroll } from '@/features/gameplay/compendium-dialog'
import { ScoreFactors } from '@/features/gameplay/score-factors'
import { useMessages } from '@/i18n/use-messages'
import { formatNumber } from '@/lib/format-number'
import { useMediaQuery } from '@/lib/use-media-query'
import { cn } from '@/lib/utils'

const STARTING_LEVEL = 1

interface GuideEntry {
  handType: PokerHandType
  /** Scoring cards come first. */
  example: string
  scoringCount: number
}

const suits: Record<string, Suit> = { S: 'spades', H: 'hearts', D: 'diamonds', C: 'clubs' }

/** From the strongest hand to the weakest. */
const guide: GuideEntry[] = [
  {
    handType: 'royalStraightFlush',
    example: 'AS KS QS JS 10S',
    scoringCount: 5,
  },
  {
    handType: 'straightFlush',
    example: '9H 8H 7H 6H 5H',
    scoringCount: 5,
  },
  {
    handType: 'fourOfAKind',
    example: 'QS QH QD QC 4H',
    scoringCount: 4,
  },
  {
    handType: 'fullHouse',
    example: 'KS KH KD 7C 7H',
    scoringCount: 5,
  },
  {
    handType: 'flush',
    example: 'KD JD 8D 5D 2D',
    scoringCount: 5,
  },
  {
    handType: 'straight',
    example: '8S 7H 6D 5C 4S',
    scoringCount: 5,
  },
  {
    handType: 'threeOfAKind',
    example: '9S 9H 9D KC 4H',
    scoringCount: 3,
  },
  {
    handType: 'twoPair',
    example: 'JS JD 6H 6C AS',
    scoringCount: 4,
  },
  {
    handType: 'pair',
    example: '10H 10C KS 7D 3S',
    scoringCount: 2,
  },
  {
    handType: 'highCard',
    example: 'AH JS 8C 5D 3S',
    scoringCount: 1,
  },
]

function parseExample(example: string): Card[] {
  return example.split(' ').map((code) => ({
    id: code,
    rank: code.slice(0, -1) as Rank,
    suit: suits[code.slice(-1)],
  }))
}

/** A compact list. On narrow screens, each hand opens to show its description. */
export function HandGuide({ game }: { game: GameState }) {
  const t = useMessages()
  // The same width as the md classes below.
  const isWide = useMediaQuery('(min-width: 48rem)')

  return (
    <CompendiumScroll label={t.guide.title}>
      <ul className="grid gap-1.5 md:grid-flow-col md:grid-cols-2 md:grid-rows-5 md:gap-2">
        {guide.map((entry) => (
          <GuideItem key={entry.handType} entry={entry} game={game} isExpandable={!isWide} />
        ))}
      </ul>
    </CompendiumScroll>
  )
}

interface GuideItemProps {
  entry: GuideEntry
  game: GameState
  /** Hides the description behind a button. */
  isExpandable: boolean
}

function GuideItem({ entry, game, isExpandable }: GuideItemProps) {
  const { handType, example, scoringCount } = entry
  const t = useMessages()
  const id = useId()
  const [isOpen, setIsOpen] = useState(false)

  const { level, chips, multiplier } = getHandBase(game, handType)
  const evolveCount = game.config.sacrificeEvolutions[handType]
  const cards = parseExample(example)
  const description = (
    <>
      {t.handDescriptions[handType](getActiveRules(game))}
      {evolveCount > 0 && ` ${t.guide.evolves(evolveCount)}`}
    </>
  )

  const badge = level > STARTING_LEVEL && (
    <span className="rounded-full border border-gold/60 px-1.5 text-xs leading-snug font-semibold text-gold tabular-nums">
      {t.guide.level(level)}
    </span>
  )

  return (
    <li className="rounded-lg panel">
      <div
        className={cn(
          'relative grid gap-x-3 px-3 py-2',
          isExpandable
            ? "grid-cols-[minmax(0,1fr)_auto_1rem] items-center gap-y-0.5 [grid-template-areas:'name_cards_icon'_'score_cards_icon']"
            : "grid-cols-[minmax(0,1fr)_auto] gap-y-1 [grid-template-areas:'name_score'_'text_cards']",
        )}
      >
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 [grid-area:name]">
          <h3
            id={`${id}-name`}
            className="font-sans leading-tight font-semibold md:text-base md:leading-tight"
            style={{ color: ARCANE_GRADIENTS[handType][1] }}
          >
            {t.handNames[handType]}
          </h3>
          {!isExpandable && badge}
        </div>
        <div className="flex flex-wrap items-center gap-x-2 [grid-area:score]">
          <p className="font-score leading-tight font-bold tabular-nums md:ml-auto md:text-lg md:leading-tight">
            <ScoreFactors chips={formatNumber(chips)} multiplier={formatNumber(multiplier)} />
          </p>
          {isExpandable && badge}
        </div>
        <div className="[grid-area:cards]">
          <MiniCards
            isCompact
            cards={cards}
            highlightedCardIds={cards.slice(0, scoringCount).map(({ id }) => id)}
          />
        </div>
        {isExpandable ? (
          <>
            <ChevronDown
              aria-hidden
              className={cn(
                'size-4 text-gold transition-transform duration-150 [grid-area:icon] motion-reduce:transition-none',
                isOpen && 'rotate-180',
              )}
            />
            {/* Covers the whole row. The cards cannot be inside it, because they are a list. */}
            <button
              type="button"
              aria-labelledby={`${id}-name`}
              aria-expanded={isOpen}
              aria-controls={isOpen ? `${id}-text` : undefined}
              onClick={() => setIsOpen(!isOpen)}
              className="absolute inset-0 cursor-pointer rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset"
            />
          </>
        ) : (
          <p className="text-[0.8125rem] leading-snug text-muted-foreground [grid-area:text]">
            {description}
          </p>
        )}
      </div>
      {isExpandable && isOpen && (
        <p id={`${id}-text`} className="mx-3 border-t py-2 text-muted-foreground">
          {description}
        </p>
      )}
    </li>
  )
}
