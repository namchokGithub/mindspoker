import type { OpponentDefinition } from '@/engine'

export const opponentIds = ['gatekeeper', 'moneylender', 'gravedigger', 'past-self'] as const
export type OpponentId = (typeof opponentIds)[number]

/** The name and rule are in `src/i18n`. */
export type Opponent = OpponentDefinition & { id: OpponentId }

/** The order here is part of the shuffle, so add new opponents to the end. */
export const opponents: Opponent[] = [
  {
    id: 'gatekeeper',
    raisedBy: { type: 'cardRank', ranks: ['J', 'Q', 'K', 'A'] },
    raisePercent: 20,
    money: 3,
  },
  {
    id: 'moneylender',
    raisedBy: { type: 'cardSuit', suits: ['hearts', 'diamonds'] },
    raisePercent: 14,
    money: 3,
  },
  {
    id: 'gravedigger',
    raisedBy: { type: 'cardRank', ranks: ['2', '3', '4', '5', '6'] },
    raisePercent: 18,
    money: 3,
  },
  {
    id: 'past-self',
    raisedBy: { type: 'cardRank', ranks: ['10', 'J', 'Q', 'K', 'A'] },
    raisePercent: 25,
    money: 3,
  },
]

/** The opponents of a normal run. The other rounds have none. */
export const roundOpponents: Record<number, OpponentId[]> = {
  3: ['gatekeeper', 'moneylender', 'gravedigger'],
  6: ['past-self'],
}

export function getOpponent(id: string): Opponent {
  const opponent = opponents.find((item) => item.id === id)
  if (!opponent) throw new Error(`Unknown opponent: ${id}`)
  return opponent
}
