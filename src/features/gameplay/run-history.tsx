import { useMemo, type ReactNode } from 'react'

import { getCardName } from '@/components/cards/card-name'
import { MiniCards } from '@/components/cards/mini-cards'
import { getModifier } from '@/content/modifiers'
import {
  ENGINE_VERSION,
  replayRun,
  type GameAction,
  type GameEvent,
  type GameState,
  type Reward,
} from '@/engine'
import { formatNumber } from '@/features/gameplay/format-number'
import { handLabels } from '@/features/gameplay/labels'

interface RoundHistory {
  round: number
  targetScore: number
  score: number
  entries: GameEvent[]
}

/** Replaying the actions gives the full history, so it also works for a restored run. */
function getHistory({ runId, seed, config }: GameState, actions: GameAction[]): RoundHistory[] {
  const { events } = replayRun({ engineVersion: ENGINE_VERSION, runId, seed, config, actions })
  const rounds: RoundHistory[] = []
  for (const event of events) {
    const current = rounds.at(-1)
    if (event.type === 'ROUND_STARTED') {
      rounds.push({ round: event.round, targetScore: event.targetScore, score: 0, entries: [] })
    } else if (current && event.type === 'HAND_PLAYED') {
      current.score = event.roundScore
      current.entries.push(event)
    } else if (
      event.type === 'CARDS_DISCARDED' ||
      event.type === 'RUN_CONTINUED' ||
      event.type === 'REWARD_CHOSEN' ||
      event.type === 'ITEM_BOUGHT' ||
      event.type === 'SHOP_REROLLED' ||
      event.type === 'CARD_REMOVED'
    ) {
      current?.entries.push(event)
    }
  }
  return rounds
}

function getRewardLabel(reward: Reward | null): string {
  if (!reward) return 'Skipped'
  switch (reward.type) {
    case 'modifier':
      return getModifier(reward.definitionId).name
    case 'handLevel':
      return `${handLabels[reward.handType]}, 1 level up`
    case 'card':
      return getCardName(reward)
  }
}

interface RunHistoryProps {
  game: GameState
  actions: GameAction[]
}

/** The latest round and action come first. */
export function RunHistory({ game, actions }: RunHistoryProps) {
  const rounds = useMemo(() => getHistory(game, actions), [game, actions])
  // Removed cards are no longer in the deck, but earlier rounds still show them.
  const removedCards = rounds.flatMap(({ entries }) =>
    entries.flatMap((event) => (event.type === 'CARD_REMOVED' ? [event.card] : [])),
  )
  const allCards = [...game.deck, ...removedCards]
  const getCards = (cardIds: string[]) =>
    cardIds.map((cardId) => allCards.find(({ id }) => id === cardId)!)

  const renderEntry = (event: GameEvent): ReactNode => {
    switch (event.type) {
      case 'HAND_PLAYED': {
        const { handType, handLevel, totalChips, multiplier, finalScore, scoringCardIds } =
          event.result
        return (
          <>
            <p>
              <span className="font-medium">
                {handLabels[handType]}, level {handLevel}
              </span>
              <span className="block tabular-nums">
                {formatNumber(totalChips)} × {formatNumber(multiplier)} ={' '}
                <strong className="text-primary">{formatNumber(finalScore)}</strong>
              </span>
            </p>
            <MiniCards cards={getCards(event.cardIds)} highlightedCardIds={scoringCardIds} />
          </>
        )
      }
      case 'CARDS_DISCARDED':
        return (
          <>
            <p className="text-muted-foreground">Discarded</p>
            <MiniCards cards={getCards(event.cardIds)} />
          </>
        )
      case 'RUN_CONTINUED':
        return <p>Run won. Continued in Endless.</p>
      case 'REWARD_CHOSEN':
        return <p>Reward: {getRewardLabel(event.reward)}</p>
      case 'ITEM_BOUGHT':
        return (
          <p>
            Bought for ${event.price}: {getRewardLabel(event.reward)}
          </p>
        )
      case 'SHOP_REROLLED':
        return <p className="text-muted-foreground">New shop items for ${event.price}</p>
      case 'CARD_REMOVED':
        return (
          <p>
            Removed for ${event.price}: {getCardName(event.card)}
          </p>
        )
      default:
        return null
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {rounds.toReversed().map(({ round, targetScore, score, entries }) => (
        <section key={round} aria-labelledby={`history-round-${round}`}>
          <div className="flex justify-between gap-2 border-b pb-1 font-semibold">
            <h3 id={`history-round-${round}`}>Round {round}</h3>
            <p className="tabular-nums">
              {formatNumber(score)} / {formatNumber(targetScore)}
            </p>
          </div>
          {entries.length === 0 ? (
            <p className="py-2 text-muted-foreground">Nothing played yet.</p>
          ) : (
            <ol reversed className="divide-y">
              {entries.toReversed().map((event, index) => (
                <li
                  key={entries.length - index}
                  className="flex flex-wrap items-center justify-between gap-2 py-2"
                >
                  {renderEntry(event)}
                </li>
              ))}
            </ol>
          )}
        </section>
      ))}
    </div>
  )
}
