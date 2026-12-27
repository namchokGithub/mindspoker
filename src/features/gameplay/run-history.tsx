import { useMemo, type ReactNode } from 'react'

import { getCardName } from '@/components/cards/card-name'
import { MiniCards } from '@/components/cards/mini-cards'
import { getContract } from '@/content/contracts'
import { getEvolution } from '@/content/evolutions'
import { getModifier } from '@/content/modifiers'
import { getOpponent } from '@/content/opponents'
import {
  ENGINE_VERSION,
  getRaise,
  replayRun,
  type GameAction,
  type GameEvent,
  type GameState,
  type Reward,
} from '@/engine'
import type { Messages } from '@/i18n/en'
import { useMessages } from '@/i18n/use-messages'
import { formatNumber } from '@/lib/format-number'

interface HistoryEntry {
  event: GameEvent
  /** The cards that had evolved by then, so older entries show the older cards. */
  evolvedCardIds: string[]
  /** Money earned by discarding these cards. */
  earned?: number
}

interface RoundHistory {
  round: number
  targetScore: number
  score: number
  entries: HistoryEntry[]
}

/** Replaying the actions gives the full history, so it also works for a restored run. */
function getHistory({ runId, seed, config }: GameState, actions: GameAction[]): RoundHistory[] {
  const { events } = replayRun({ engineVersion: ENGINE_VERSION, runId, seed, config, actions })
  const rounds: RoundHistory[] = []
  let evolvedCardIds: string[] = []
  for (const event of events) {
    const current = rounds.at(-1)
    if (event.type === 'HAND_SACRIFICED') {
      evolvedCardIds = [...evolvedCardIds, ...event.evolvedCardIds]
    }
    if (event.type === 'EFFECT_TRIGGERED' && event.outcome.type === 'addMoney') {
      const entry = current?.entries.at(-1)
      if (entry) entry.earned = (entry.earned ?? 0) + event.outcome.amount
    }
    if (current && event.type === 'OPPONENT_REVEALED') current.targetScore = event.targetScore
    if (event.type === 'ROUND_STARTED') {
      rounds.push({ round: event.round, targetScore: event.targetScore, score: 0, entries: [] })
    } else if (current && event.type === 'HAND_PLAYED') {
      current.score = event.roundScore
      current.entries.push({ event, evolvedCardIds })
    } else if (
      event.type === 'HAND_SACRIFICED' ||
      event.type === 'CARDS_DISCARDED' ||
      event.type === 'RUN_CONTINUED' ||
      event.type === 'REWARD_CHOSEN' ||
      event.type === 'ITEM_BOUGHT' ||
      event.type === 'SHOP_REROLLED' ||
      event.type === 'CARD_REMOVED' ||
      event.type === 'CONTRACT_ACCEPTED' ||
      event.type === 'CONTRACT_COMPLETED' ||
      event.type === 'CONTRACT_FAILED' ||
      event.type === 'OPPONENT_REVEALED' ||
      event.type === 'OPPONENT_BEATEN'
    ) {
      current?.entries.push({ event, evolvedCardIds })
    }
  }
  return rounds
}

function getRewardLabel(reward: Reward | null, t: Messages): string {
  if (!reward) return t.history.skipped
  switch (reward.type) {
    case 'modifier':
      return t.modifierNames[getModifier(reward.definitionId).id]
    case 'handLevel':
      return t.history.levelUp(t.handNames[reward.handType])
    case 'card':
      return getCardName(reward, t)
  }
}

function getContractName(definitionId: string, t: Messages): string {
  return t.contractNames[getContract(definitionId).id]
}

interface RunHistoryProps {
  game: GameState
  actions: GameAction[]
}

/** The latest round and action come first. */
export function RunHistory({ game, actions }: RunHistoryProps) {
  const t = useMessages()
  const { config } = game
  const rounds = useMemo(() => getHistory(game, actions), [game, actions])
  // Removed cards are no longer in the deck, but earlier rounds still show them.
  const removedCards = rounds.flatMap(({ entries }) =>
    entries.flatMap(({ event }) => (event.type === 'CARD_REMOVED' ? [event.card] : [])),
  )
  const allCards = [...game.deck, ...removedCards]

  const renderEntry = (
    { event, evolvedCardIds, earned }: HistoryEntry,
    round: number,
  ): ReactNode => {
    const getCards = (cardIds: string[]) =>
      cardIds.map((cardId) => {
        const card = allCards.find(({ id }) => id === cardId)!
        return evolvedCardIds.includes(cardId) ? card : { ...card, evolutionId: undefined }
      })
    switch (event.type) {
      case 'HAND_PLAYED': {
        const { handType, handLevel, totalChips, multiplier, finalScore, scoringCardIds } =
          event.result
        return (
          <>
            <p>
              <span className="font-medium">
                {t.handNames[handType]}
                {t.levelSuffix(handLevel)}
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
      case 'HAND_SACRIFICED':
        return (
          <>
            <p>
              <span className="font-medium">{t.sacrifice.done(t.handNames[event.handType])}</span>
              <span className="block text-primary">
                {t.sacrifice.evolved(
                  event.evolvedCardIds.length,
                  t.evolutionNames[getEvolution(event.evolutionId).id],
                )}
              </span>
            </p>
            <MiniCards cards={getCards(event.cardIds)} highlightedCardIds={event.evolvedCardIds} />
          </>
        )
      case 'CARDS_DISCARDED':
        return (
          <>
            <p className="text-muted-foreground">
              {t.history.discarded}
              {earned && (
                <span className="block font-semibold text-primary">
                  {t.effects.addMoney(earned)}
                </span>
              )}
            </p>
            <MiniCards cards={getCards(event.cardIds)} />
          </>
        )
      case 'RUN_CONTINUED':
        return <p>{t.history.continued}</p>
      case 'REWARD_CHOSEN':
        return <p>{t.history.reward(getRewardLabel(event.reward, t))}</p>
      case 'ITEM_BOUGHT':
        return <p>{t.history.bought(getRewardLabel(event.reward, t), event.price)}</p>
      case 'SHOP_REROLLED':
        return <p className="text-muted-foreground">{t.history.newItems(event.price)}</p>
      case 'CARD_REMOVED':
        return <p>{t.history.removed(getCardName(event.card, t), event.price)}</p>
      case 'CONTRACT_ACCEPTED':
        return (
          <p>{t.history.contractAccepted(getContractName(event.definitionId, t), event.stake)}</p>
        )
      case 'CONTRACT_COMPLETED':
        return (
          <p>
            {getContractName(event.definitionId, t)}:{' '}
            <span className="font-semibold text-primary">{t.contract.completed(event.payout)}</span>
          </p>
        )
      case 'CONTRACT_FAILED':
        return (
          <p className="text-muted-foreground">
            {getContractName(event.definitionId, t)}: {t.contract.failed(event.stake)}
          </p>
        )
      case 'OPPONENT_REVEALED':
        return (
          <p className={event.card.isRaise ? 'text-primary' : 'text-muted-foreground'}>
            {t.opponent.revealed(
              t.opponentNames[getOpponent(event.definitionId).id],
              getCardName(event.card, t),
              event.card.isRaise
                ? formatNumber(getRaise({ config, round }, event.definitionId))
                : null,
            )}
          </p>
        )
      case 'OPPONENT_BEATEN':
        return (
          <p className="font-semibold text-primary">
            {t.opponent.beaten(t.opponentNames[getOpponent(event.definitionId).id], event.money)}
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
            <h3 id={`history-round-${round}`}>{t.history.round(round)}</h3>
            <p className="tabular-nums">
              {formatNumber(score)} / {formatNumber(targetScore)}
            </p>
          </div>
          {entries.length === 0 ? (
            <p className="py-2 text-muted-foreground">{t.history.empty}</p>
          ) : (
            <ol reversed className="divide-y">
              {entries.toReversed().map((entry, index) => (
                <li
                  key={entries.length - index}
                  className="flex flex-wrap items-center justify-between gap-2 py-2"
                >
                  {renderEntry(entry, round)}
                </li>
              ))}
            </ol>
          )}
        </section>
      ))}
    </div>
  )
}
