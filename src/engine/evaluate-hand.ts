import type { Card, GameRules, HandEvaluation, PokerHandType, Rank, Suit } from './types'

const SUITS: Suit[] = ['spades', 'hearts', 'clubs', 'diamonds']

type HasSuit = (card: Card, suit: Suit) => boolean

const LOW_ACE = 1
const HIGH_ACE = 14

const RANK_ORDER: Record<Rank, number> = {
  '2': 2,
  '3': 3,
  '4': 4,
  '5': 5,
  '6': 6,
  '7': 7,
  '8': 8,
  '9': 9,
  '10': 10,
  J: 11,
  Q: 12,
  K: 13,
  A: HIGH_ACE,
}

function groupBy<K>(cards: Card[], getKey: (card: Card) => K): Card[][] {
  const groups = new Map<K, Card[]>()
  for (const card of cards) {
    const key = getKey(card)
    groups.set(key, [...(groups.get(key) ?? []), card])
  }
  return [...groups.values()]
}

/** Returns the longest run, highest rank first. The higher run wins a tie. */
function findLongestRun(cards: Card[], maxGaps: number): Card[] {
  const byOrder = new Map<number, Card>()
  for (const card of cards) {
    const order = RANK_ORDER[card.rank]
    if (!byOrder.has(order)) byOrder.set(order, card)
  }
  const ace = byOrder.get(HIGH_ACE)
  if (ace) byOrder.set(LOW_ACE, ace)

  let longest: Card[] = []
  for (let high = HIGH_ACE; high > LOW_ACE; high--) {
    const run: Card[] = []
    let gapsLeft = maxGaps
    for (let order = high; ; order--) {
      const card = byOrder.get(order)
      if (card) run.push(card)
      // A gap must have a card on both sides, and is never wider than one rank.
      else if (run.length > 0 && gapsLeft > 0 && byOrder.has(order - 1)) gapsLeft--
      else break
    }
    if (run.length > longest.length) longest = run
  }
  return longest
}

/** Returns the group with the most cards. Higher ranks win a tie, which needs any-suit cards. */
function findLargest(groups: Card[][]): Card[] {
  const getRankTotal = (cards: Card[]) =>
    cards.reduce((total, { rank }) => total + RANK_ORDER[rank], 0)
  return groups.reduce((best, group) => {
    const difference = group.length - best.length || getRankTotal(group) - getRankTotal(best)
    return difference > 0 ? group : best
  })
}

function findBestHand(cards: Card[], rules: GameRules, hasSuit: HasSuit): [PokerHandType, Card[]] {
  const suitGroups = SUITS.map((suit) => cards.filter((card) => hasSuit(card, suit)))
  const suited = findLargest(suitGroups)
  const rankGroups = groupBy(cards, ({ rank }) => rank).sort((a, b) => b.length - a.length)
  const [largest, second = []] = rankGroups

  const suitedRun = findLargest(
    suitGroups.map((group) => findLongestRun(group, rules.straightGaps)),
  )
  if (suitedRun.length >= Math.max(rules.flushSize, rules.straightSize)) {
    const isRoyal =
      suitedRun.length === 5 && suitedRun[0].rank === 'A' && suitedRun[4].rank === '10'
    return [isRoyal ? 'royalStraightFlush' : 'straightFlush', suitedRun]
  }
  if (largest.length >= 4) return ['fourOfAKind', largest.slice(0, 4)]
  if (largest.length === 3 && second.length === 2) return ['fullHouse', cards]
  if (suited.length >= rules.flushSize) return ['flush', suited]

  const run = findLongestRun(cards, rules.straightGaps)
  if (run.length >= rules.straightSize) return ['straight', run]
  if (largest.length === 3) return ['threeOfAKind', largest]
  if (largest.length === 2 && second.length === 2) return ['twoPair', [...largest, ...second]]
  if (largest.length === 2) return ['pair', largest]

  const highest = cards.reduce((a, b) => (RANK_ORDER[b.rank] > RANK_ORDER[a.rank] ? b : a))
  return ['highCard', [highest]]
}

/** Expects one to five cards in selection order. */
export function evaluateHand(
  cards: Card[],
  rules: GameRules,
  hasSuit: HasSuit = (card, suit) => card.suit === suit,
): HandEvaluation {
  const [handType, handCards] = findBestHand(cards, rules, hasSuit)
  const scoringCards = rules.allPlayedCardsScore
    ? cards
    : cards.filter((card) => handCards.includes(card))
  return { handType, scoringCardIds: scoringCards.map(({ id }) => id) }
}
