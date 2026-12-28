import {
  ChevronDown,
  CircleCheck,
  CircleDot,
  CircleX,
  Crown,
  Gift,
  ScrollText,
  ShoppingBag,
  Spade,
  Sparkles,
  Swords,
  Trash2,
  type LucideIcon,
} from 'lucide-react'
import { useId, useMemo, useState } from 'react'

import { getCardName } from '@/components/cards/card-name'
import { MiniCards } from '@/components/cards/mini-cards'
import { CompendiumScroll } from '@/components/compendium/compendium-dialog'
import { ScoreFactors } from '@/components/compendium/score-factors'
import { getContract } from '@/content/contracts'
import { getEvolution } from '@/content/evolutions'
import { getModifier } from '@/content/modifiers'
import { getOpponent } from '@/content/opponents'
import { getRaise, type Card, type GameAction, type GameState, type Reward } from '@/engine'
import {
  getAllCards,
  getRoundHistory,
  type HistoryEntry,
  type HistoryKind,
  type RoundHistory,
  type RoundStatus,
} from '@/features/gameplay/round-history'
import type { Messages } from '@/i18n/en'
import { useMessages } from '@/i18n/use-messages'
import { formatNumber } from '@/lib/format-number'
import { cn } from '@/lib/utils'

/** The names for screen readers are in `src/i18n`. */
const kindIcons: Record<HistoryKind, LucideIcon> = {
  play: Spade,
  discard: Trash2,
  evolve: Sparkles,
  purchase: ShoppingBag,
  reward: Gift,
  contract: ScrollText,
  opponent: Swords,
  other: Crown,
}

const statusIcons: Record<RoundStatus, LucideIcon> = {
  active: CircleDot,
  won: CircleCheck,
  lost: CircleX,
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

/** A timeline of the rounds. The latest round and event come first. */
export function RunHistory({ game, actions }: RunHistoryProps) {
  const t = useMessages()
  const rounds = useMemo(() => getRoundHistory(game, actions), [game, actions])
  const allCards = useMemo(() => getAllCards(game, rounds), [game, rounds])

  return (
    <CompendiumScroll label={t.history.title}>
      <ol reversed className="flex flex-col gap-2">
        {rounds.toReversed().map((history, index) => (
          <Round
            key={history.round}
            history={history}
            game={game}
            allCards={allCards}
            isLatest={index === 0}
            isFirst={index === rounds.length - 1}
          />
        ))}
      </ol>
    </CompendiumScroll>
  )
}

interface RoundProps {
  history: RoundHistory
  game: GameState
  allCards: Card[]
  /** Open until the player closes it. */
  isLatest: boolean
  /** The end of the line. */
  isFirst: boolean
}

function Round({ history, game, allCards, isLatest, isFirst }: RoundProps) {
  const t = useMessages()
  const entriesId = useId()
  const [isOpen, setIsOpen] = useState(isLatest)
  const { round, status, score, targetScore, entries } = history
  const StatusIcon = statusIcons[status]

  return (
    <li className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-2 sm:grid-cols-[1.5rem_minmax(0,1fr)] sm:gap-x-3">
      <span aria-hidden className="relative row-span-2 flex justify-center pt-3">
        {!isFirst && <span className="absolute top-9 -bottom-4 w-px bg-gold/50" />}
        <StatusIcon
          className={cn('size-5 shrink-0', status === 'lost' ? 'text-destructive' : 'text-gold')}
        />
      </span>
      <h3 className="font-sans">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={isOpen ? entriesId : undefined}
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            'flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-lg panel px-3 py-1.5 text-left transition-colors outline-none hover:border-gold/60 focus-visible:ring-3 focus-visible:ring-ring motion-reduce:transition-none',
            isLatest && 'border-gold/60',
          )}
        >
          <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-3">
            <span>
              <span className="font-semibold sm:text-base">{t.history.round(round)}</span>{' '}
              <span
                className={cn(
                  'text-xs font-medium',
                  status === 'won' ? 'text-gold' : 'text-muted-foreground',
                )}
              >
                {t.history.statuses[status]}
              </span>
            </span>
            <span className="font-score font-bold tabular-nums">
              {formatNumber(score)}
              <span className="text-muted-foreground"> / {formatNumber(targetScore)}</span>
            </span>
          </span>
          <ChevronDown
            aria-hidden
            className={cn(
              'size-4 shrink-0 text-gold transition-transform duration-150 motion-reduce:transition-none',
              isOpen && 'rotate-180',
            )}
          />
        </button>
      </h3>
      {isOpen && (
        <div id={entriesId} className="px-1">
          {entries.length === 0 ? (
            <p className="px-2 py-3 text-muted-foreground">{t.history.empty}</p>
          ) : (
            <ol reversed className="divide-y divide-border/60">
              {entries.toReversed().map((entry, index) => {
                const KindIcon = kindIcons[entry.kind]
                return (
                  <li
                    key={entries.length - index}
                    className="flex items-center gap-2 py-2 max-sm:items-start"
                  >
                    <KindIcon
                      aria-hidden
                      className={cn(
                        'size-4 shrink-0 max-sm:mt-0.5',
                        entry.kind === 'evolve' ? 'text-arcane' : 'text-gold',
                      )}
                    />
                    <span className="sr-only">{t.history.kinds[entry.kind]}</span>
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1.5 max-sm:items-start">
                      <EventDetails entry={entry} round={round} game={game} allCards={allCards} />
                    </div>
                  </li>
                )
              })}
            </ol>
          )}
        </div>
      )}
    </li>
  )
}

interface EventDetailsProps {
  entry: HistoryEntry
  round: number
  game: GameState
  allCards: Card[]
}

/** Takes the rest of the line. The cards go below it when they leave no room for a score. */
const besideCards = 'min-w-20 flex-1'

function EventDetails({
  entry: { event, evolvedCardIds, earned },
  round,
  game,
  allCards,
}: EventDetailsProps) {
  const t = useMessages()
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
          <p className={besideCards}>
            <span className="font-medium">
              {t.handNames[handType]}
              {t.levelSuffix(handLevel)}
            </span>
            <span className="block font-score font-bold tabular-nums">
              <ScoreFactors
                chips={formatNumber(totalChips)}
                multiplier={formatNumber(multiplier)}
              />
              {' = '}
              <strong className="text-gold">{formatNumber(finalScore)}</strong>
            </span>
          </p>
          <MiniCards cards={getCards(event.cardIds)} highlightedCardIds={scoringCardIds} />
        </>
      )
    }
    case 'HAND_SACRIFICED':
      return (
        <>
          <p className={besideCards}>
            <span className="font-medium">{t.sacrifice.done(t.handNames[event.handType])}</span>
            <span className="block text-gold">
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
          <p className={cn(besideCards, 'text-muted-foreground')}>
            {t.history.discarded}
            {earned && (
              <span className="block font-semibold text-gold">{t.effects.addMoney(earned)}</span>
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
          <span className="font-semibold text-gold">{t.contract.completed(event.payout)}</span>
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
        <p className={event.card.isRaise ? 'text-gold' : 'text-muted-foreground'}>
          {t.opponent.revealed(
            t.opponentNames[getOpponent(event.definitionId).id],
            getCardName(event.card, t),
            event.card.isRaise
              ? formatNumber(getRaise({ config: game.config, round }, event.definitionId))
              : null,
          )}
        </p>
      )
    case 'OPPONENT_BEATEN':
      return (
        <p className="font-semibold text-gold">
          {t.opponent.beaten(t.opponentNames[getOpponent(event.definitionId).id], event.money)}
        </p>
      )
  }
}
