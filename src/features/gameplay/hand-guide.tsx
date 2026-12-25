import { MiniCards } from '@/components/cards/mini-cards'
import {
  getActiveRules,
  getHandBase,
  type Card,
  type GameRules,
  type GameState,
  type PokerHandType,
  type Rank,
  type Suit,
} from '@/engine'
import { handLabels } from '@/features/gameplay/labels'

interface GuideEntry {
  handType: PokerHandType
  describe: (rules: GameRules) => string
  /** Scoring cards come first. */
  example: string
  scoringCount: number
}

const suits: Record<string, Suit> = { S: 'spades', H: 'hearts', D: 'diamonds', C: 'clubs' }

/** From the strongest hand to the weakest. */
const guide: GuideEntry[] = [
  {
    handType: 'royalStraightFlush',
    describe: () => '10, J, Q, K, and A of one suit.',
    example: 'AS KS QS JS 10S',
    scoringCount: 5,
  },
  {
    handType: 'straightFlush',
    describe: ({ flushSize, straightSize }) =>
      `${Math.max(flushSize, straightSize)} cards in a row, all of one suit.`,
    example: '9H 8H 7H 6H 5H',
    scoringCount: 5,
  },
  {
    handType: 'fourOfAKind',
    describe: () => '4 cards of the same rank.',
    example: 'QS QH QD QC 4H',
    scoringCount: 4,
  },
  {
    handType: 'fullHouse',
    describe: () => '3 cards of one rank and 2 of another.',
    example: 'KS KH KD 7C 7H',
    scoringCount: 5,
  },
  {
    handType: 'flush',
    describe: ({ flushSize }) => `${flushSize} cards of the same suit, in any order.`,
    example: 'KD JD 8D 5D 2D',
    scoringCount: 5,
  },
  {
    handType: 'straight',
    describe: ({ straightSize }) =>
      `${straightSize} cards in a row, of any suit. An ace can be high or low.`,
    example: '8S 7H 6D 5C 4S',
    scoringCount: 5,
  },
  {
    handType: 'threeOfAKind',
    describe: () => '3 cards of the same rank.',
    example: '9S 9H 9D KC 4H',
    scoringCount: 3,
  },
  {
    handType: 'twoPair',
    describe: () => '2 pairs of different ranks.',
    example: 'JS JD 6H 6C AS',
    scoringCount: 4,
  },
  {
    handType: 'pair',
    describe: () => '2 cards of the same rank.',
    example: '10H 10C KS 7D 3S',
    scoringCount: 2,
  },
  {
    handType: 'highCard',
    describe: () => 'No other hand. Only the highest card scores.',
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
  const rules = getActiveRules(game)

  return (
    <ul className="divide-y">
      {guide.map(({ handType, describe, example, scoringCount }) => {
        const { level, chips, multiplier } = getHandBase(game, handType)
        const cards = parseExample(example)
        return (
          <li key={handType} className="flex flex-col gap-2 py-3">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-semibold">
                {handLabels[handType]}
                <span className="font-normal text-muted-foreground">, level {level}</span>
              </h3>
              <p className="shrink-0 font-semibold text-primary tabular-nums">
                {chips} × {multiplier}
              </p>
            </div>
            <p className="text-muted-foreground">{describe(rules)}</p>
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
