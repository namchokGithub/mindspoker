import {
  ENGINE_VERSION,
  replayRun,
  type Card,
  type GameAction,
  type GameEvent,
  type GameState,
} from '@/engine'

export type HistoryKind =
  'play' | 'discard' | 'evolve' | 'purchase' | 'reward' | 'contract' | 'opponent' | 'other'

/** The history leaves out all other events. */
const eventKinds = {
  HAND_PLAYED: 'play',
  CARDS_DISCARDED: 'discard',
  HAND_SACRIFICED: 'evolve',
  ITEM_BOUGHT: 'purchase',
  SHOP_REROLLED: 'purchase',
  CARD_REMOVED: 'purchase',
  REWARD_CHOSEN: 'reward',
  CONTRACT_ACCEPTED: 'contract',
  CONTRACT_COMPLETED: 'contract',
  CONTRACT_FAILED: 'contract',
  OPPONENT_REVEALED: 'opponent',
  OPPONENT_BEATEN: 'opponent',
  RUN_CONTINUED: 'other',
} as const satisfies Partial<Record<GameEvent['type'], HistoryKind>>

export type HistoryEvent = Extract<GameEvent, { type: keyof typeof eventKinds }>

const isHistoryEvent = (event: GameEvent): event is HistoryEvent => event.type in eventKinds

export interface HistoryEntry {
  kind: HistoryKind
  event: HistoryEvent
  /** The cards that had evolved by then, so older entries show the older cards. */
  evolvedCardIds: string[]
  /** Money earned by discarding these cards. */
  earned?: number
}

export type RoundStatus = 'active' | 'won' | 'lost'

export interface RoundHistory {
  round: number
  status: RoundStatus
  targetScore: number
  score: number
  entries: HistoryEntry[]
}

/** Replaying the actions gives the full history, so it also works for a restored run. */
export function getRoundHistory(
  { runId, seed, config }: GameState,
  actions: GameAction[],
): RoundHistory[] {
  const { events } = replayRun({ engineVersion: ENGINE_VERSION, runId, seed, config, actions })
  const rounds: RoundHistory[] = []
  let evolvedCardIds: string[] = []
  for (const event of events) {
    if (event.type === 'ROUND_STARTED') {
      const { round, targetScore } = event
      rounds.push({ round, status: 'active', targetScore, score: 0, entries: [] })
    }
    const current = rounds.at(-1)
    if (!current) continue
    if (event.type === 'HAND_SACRIFICED') {
      evolvedCardIds = [...evolvedCardIds, ...event.evolvedCardIds]
    }
    if (event.type === 'EFFECT_TRIGGERED' && event.outcome.type === 'addMoney') {
      const entry = current.entries.at(-1)
      if (entry) entry.earned = (entry.earned ?? 0) + event.outcome.amount
    }
    if (event.type === 'OPPONENT_REVEALED') current.targetScore = event.targetScore
    if (event.type === 'HAND_PLAYED') current.score = event.roundScore
    if (event.type === 'ROUND_WON') current.status = 'won'
    if (event.type === 'RUN_LOST') current.status = 'lost'
    if (isHistoryEvent(event)) {
      current.entries.push({ kind: eventKinds[event.type], event, evolvedCardIds })
    }
  }
  return rounds
}

/** Removed cards are no longer in the deck, but earlier rounds still show them. */
export function getAllCards({ deck }: GameState, rounds: RoundHistory[]): Card[] {
  const removedCards = rounds.flatMap(({ entries }) =>
    entries.flatMap(({ event }) => (event.type === 'CARD_REMOVED' ? [event.card] : [])),
  )
  return [...deck, ...removedCards]
}
