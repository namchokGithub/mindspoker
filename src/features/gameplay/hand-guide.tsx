import { MiniCards } from '@/components/cards/mini-cards'
import {
  getActiveRules,
  getHandBase,
  type Card,
  type GameState,
  type PokerHandType,
  type Rank,
  type Suit,
} from '@/engine'
import { useMessages } from '@/i18n/use-messages'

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

export function HandGuide({ game }: { game: GameState }) {
  const t = useMessages()
  const rules = getActiveRules(game)

  return (
    <ul className="divide-y">
      {guide.map(({ handType, example, scoringCount }) => {
        const { level, chips, multiplier } = getHandBase(game, handType)
        const evolveCount = game.config.sacrificeEvolutions[handType]
        const cards = parseExample(example)
        return (
          <li key={handType} className="flex flex-col gap-2 py-3">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-semibold">
                {t.handNames[handType]}
                <span className="font-normal text-muted-foreground">{t.levelSuffix(level)}</span>
              </h3>
              <p className="shrink-0 font-semibold text-primary tabular-nums">
                {chips} × {multiplier}
              </p>
            </div>
            <p className="text-muted-foreground">
              {t.handDescriptions[handType](rules)}
              {evolveCount > 0 && ` ${t.guide.evolves(evolveCount)}`}
            </p>
            <MiniCards
              cards={cards}
              highlightedCardIds={cards.slice(0, scoringCount).map(({ id }) => id)}
            />
          </li>
        )
      })}
    </ul>
  )
}
