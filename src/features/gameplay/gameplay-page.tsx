import { BookOpen, History, Layers } from 'lucide-react'
import { useReducedMotionConfig } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { PageLayout } from '@/app/page-layout'
import { playSound } from '@/audio/play-sound'
import { CardHand } from '@/components/cards/card-hand'
import { Button } from '@/components/ui/button'
import { getChallenge } from '@/content/challenges'
import { getClass } from '@/content/classes'
import {
  applyAction,
  getRaise,
  previewHand,
  type GameAction,
  type GameConfig,
  type GameEvent,
  type GameState,
} from '@/engine'
import { ContractPanel, ContractStatus } from '@/features/gameplay/contract-panel'
import { DeckView } from '@/features/gameplay/deck-view'
import { HandGuide } from '@/features/gameplay/hand-guide'
import { InfoDialog } from '@/features/gameplay/info-dialog'
import { getErrorMessage } from '@/features/gameplay/labels'
import { ModifierBar } from '@/features/gameplay/modifier-bar'
import { NextOpponent, OpponentBeaten, OpponentPanel } from '@/features/gameplay/opponent-panel'
import { PlayArea } from '@/features/gameplay/play-area'
import { QuestNotice } from '@/features/gameplay/quest-notice'
import { RewardPicker } from '@/features/gameplay/reward-picker'
import { RunHistory } from '@/features/gameplay/run-history'
import { SacrificeDialog } from '@/features/gameplay/sacrifice-dialog'
import { ShopPanel } from '@/features/gameplay/shop-panel'
import { sortCards, type SortKey } from '@/features/gameplay/sort-cards'
import { useSelectionStore } from '@/features/gameplay/selection-store'
import { useScoreSequence } from '@/features/gameplay/use-score-sequence'
import { useMessages } from '@/i18n/use-messages'
import { formatCompact } from '@/lib/format-number'
import { useGameStore } from '@/stores/game-store'
import { createNextRunConfig } from '@/stores/next-run-config'

const slideEvents: GameEvent['type'][] = ['CARDS_DRAWN', 'SHOP_REROLLED', 'CARD_REMOVED']

const rewardEvents: GameEvent['type'][] = [
  'REWARD_CHOSEN',
  'ITEM_BOUGHT',
  'HAND_SACRIFICED',
  'CONTRACT_ACCEPTED',
]

function getDiscardMoney(events: GameEvent[]): number {
  return events.reduce(
    (total, event) =>
      event.type === 'EFFECT_TRIGGERED' && event.outcome.type === 'addMoney'
        ? total + event.outcome.amount
        : total,
    0,
  )
}

/** Long enough to ignore the second tap of a double tap. */
const DOUBLE_TAP_MS = 400

// Three buttons above two on narrow screens, and one row on wide screens.
const topButtonClass = 'col-span-2 h-11 px-1 sm:col-span-1'
const bottomButtonClass = 'col-span-3 h-11 px-1 sm:col-span-1'

type NextAction = 'nextRound' | 'continueRun'

export function GameplayPage() {
  const t = useMessages()
  const game = useGameStore((state) => state.game)

  useEffect(() => {
    // Returning to this page continues the current run.
    const store = useGameStore.getState()
    if (!store.game) store.startRun({ config: createNextRunConfig() })
  }, [])

  return (
    <PageLayout title={t.game.title} actions={game && <RunInfo game={game} />}>
      {game && <Game key={game.runId} game={game} />}
    </PageLayout>
  )
}

/** Read-only details of the run, in the page header. */
function RunInfo({ game }: { game: GameState }) {
  const t = useMessages()
  const actions = useGameStore((state) => state.actions)

  return (
    <>
      <InfoDialog
        label={t.deck.button}
        icon={Layers}
        title={t.deck.title}
        description={t.deck.description}
      >
        <DeckView game={game} />
      </InfoDialog>
      <InfoDialog
        label={t.guide.button}
        icon={BookOpen}
        title={t.guide.title}
        description={t.guide.description}
      >
        <HandGuide game={game} />
      </InfoDialog>
      <InfoDialog
        label={t.history.button}
        icon={History}
        title={t.history.title}
        description={t.history.description}
      >
        <RunHistory game={game} actions={actions} />
      </InfoDialog>
    </>
  )
}

function Game({ game }: { game: GameState }) {
  const t = useMessages()
  const [sortKey, setSortKey] = useState<SortKey>('rank')
  const { selectedIds, toggle, clear } = useSelectionStore()
  const eventBatch = useGameStore((state) => state.eventBatch)
  const dispatch = useGameStore((state) => state.dispatch)
  const startRun = useGameStore((state) => state.startRun)

  const { config, status } = game
  const isPlaying = status === 'playing'

  const isInstant = useReducedMotionConfig() === true
  const { played, step, skip } = useScoreSequence(eventBatch, isInstant)
  const isAnimating = step !== undefined
  const challengeId = getChallenge(config)
  const classId = getClass(config)
  const isEndless = game.round > config.rounds.length

  const reveal = eventBatch?.events.find((event) => event.type === 'OPPONENT_REVEALED')
  const soundedBatchId = useRef(eventBatch?.id)
  useEffect(() => {
    if (!eventBatch || isAnimating || soundedBatchId.current === eventBatch.id) return
    soundedBatchId.current = eventBatch.id
    const types = eventBatch.events.map(({ type }) => type)
    if (types.includes('RUN_LOST')) playSound('lose')
    else if (types.includes('ROUND_WON')) playSound('win')
    else if (getDiscardMoney(eventBatch.events) > 0) playSound('reward')
    else if (types.some((type) => rewardEvents.includes(type))) playSound('reward')
    // Lower than in a score, because the target went up.
    else if (reveal?.card.isRaise) playSound('multiplier', 0.6)
    else if (types.some((type) => slideEvents.includes(type))) playSound('slide')
  }, [eventBatch, isAnimating, reveal])

  // Leaving the page or starting another run removes the old selection.
  useEffect(() => clear, [clear])

  // The engine decides whether an action is allowed, so the rules stay in one place.
  const getError = (type: 'playHand' | 'discardHand') => {
    const result = applyAction(game, { type, cardIds: selectedIds })
    return result.ok ? null : result.error
  }
  const playError = getError('playHand')
  const discardError = getError('discardHand')
  const error = playError ?? discardError

  const submit = (type: 'playHand' | 'discardHand') => {
    // Read the latest selection, because rapid clicks can arrive before a render.
    const { selectedIds: cardIds } = useSelectionStore.getState()
    if (dispatch({ type, cardIds }) === null) clear()
  }
  const sacrificed = eventBatch?.events.find((event) => event.type === 'HAND_SACRIFICED') ?? null
  const discardMoney = eventBatch ? getDiscardMoney(eventBatch.events) : 0
  const statusRef = useRef<HTMLParagraphElement>(null)
  const select = (id: string) => {
    skip()
    const before = useSelectionStore.getState().selectedIds
    toggle(id, config.maxSelectedCards)
    if (useSelectionStore.getState().selectedIds !== before) playSound('select')
  }
  // A double tap on the reward dialog must not buy an item or skip the shop behind it.
  const rewardClosedAt = useRef(-Infinity)
  const dispatchAfterReward = (action: GameAction) => {
    if (performance.now() - rewardClosedAt.current >= DOUBLE_TAP_MS) dispatch(action)
  }
  const restart = (options: { seed?: string; config: GameConfig }) => {
    clear()
    startRun(options)
  }

  const canDo = (type: NextAction) => !isAnimating && applyAction(game, { type }).ok
  const nextAction = canDo('nextRound') ? 'nextRound' : canDo('continueRun') ? 'continueRun' : null

  const preview = previewHand(game, selectedIds)
  // The answer of the opponent also waits for the animation.
  const { opponent } = game
  const shownOpponent =
    opponent && isAnimating && reveal
      ? {
          ...opponent,
          // The same type as a hidden card, so the highest target stays right.
          hiddenCards: [reveal.card, ...opponent.hiddenCards],
          revealedCards: opponent.revealedCards.slice(0, -1),
        }
      : opponent
  const targetScore =
    isAnimating && reveal?.card.isRaise
      ? game.targetScore - getRaise(game, reveal.definitionId)
      : game.targetScore
  const hasWonRound = !isAnimating && (status === 'roundWon' || status === 'runWon')
  // The result of a contract also waits for the animation. The line stays, so the hand never moves.
  const isContractDecided = eventBatch?.events.some(
    ({ type }) => type === 'CONTRACT_COMPLETED' || type === 'CONTRACT_FAILED',
  )
  const shownContract =
    game.contract && isAnimating && isContractDecided
      ? { ...game.contract, status: 'active' as const }
      : game.contract
  // The score rises when the animation ends, although the game state is already final.
  const shownScore = isAnimating && played ? game.score - played.result.finalScore : game.score
  const stats = [
    {
      label: t.game.round,
      value: isEndless ? game.round : `${game.round}/${config.rounds.length}`,
    },
    { label: t.game.target, value: formatCompact(targetScore) },
    { label: t.game.score, value: formatCompact(shownScore) },
    { label: t.game.hands, value: game.playsRemaining },
    { label: t.game.discards, value: game.discardsRemaining },
  ]

  return (
    <>
      <QuestNotice
        noticeId={eventBatch?.id}
        quests={(!isAnimating && eventBatch?.completedQuests) || []}
        completedChapters={(!isAnimating && eventBatch?.completedChapters) || []}
        completedClassChapters={(!isAnimating && eventBatch?.completedClassChapters) || []}
        hasWonRun={!isAnimating && !!eventBatch?.events.some(({ type }) => type === 'RUN_WON')}
      />
      <div className="sticky top-0 z-10 overflow-hidden rounded-xl border bg-card">
        <dl className="grid grid-cols-5 divide-x">
          {stats.map(({ label, value }) => (
            <div key={label} className="px-1 py-2 text-center max-[360px]:px-0 sm:p-3">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="font-score font-bold tabular-nums max-[360px]:text-sm sm:text-lg">
                {value}
              </dd>
            </div>
          ))}
        </dl>
        {/* The numbers above say the same. */}
        <div aria-hidden className="h-1 bg-background">
          <div
            className="h-full origin-left bg-primary transition-transform duration-300 motion-reduce:transition-none"
            style={{ transform: `scaleX(${Math.min(shownScore / targetScore, 1)})` }}
          />
        </div>
      </div>

      <p className="-my-1 flex justify-between gap-2 text-sm text-muted-foreground sm:-my-3">
        <span>
          {t.game.cardsDrawn}{' '}
          <span className="font-semibold text-foreground tabular-nums">
            {game.deck.length - game.drawPile.length}/{game.deck.length}
          </span>
        </span>
        {challengeId && (
          <span className="text-center">
            <span className="font-semibold text-primary">{t.challengeNames[challengeId]}</span>
            <span className="max-sm:hidden">: {t.challengeRules[challengeId]}</span>
          </span>
        )}
        {/* The first class changes nothing. */}
        {classId && classId !== 'wanderer' && (
          <span className="text-center">
            <span className="font-semibold text-primary">{t.classNames[classId]}</span>
            <span className="max-sm:hidden">: {t.classRules[classId]}</span>
          </span>
        )}
        <span>
          {t.game.money}{' '}
          <span className="font-semibold text-foreground tabular-nums">${game.money}</span>
        </span>
      </p>

      {shownOpponent &&
        (hasWonRound ? (
          <OpponentBeaten game={game} />
        ) : (
          <OpponentPanel game={{ ...game, targetScore }} opponent={shownOpponent} />
        ))}

      {shownContract && <ContractStatus game={game} contract={shownContract} />}

      <PlayArea
        game={game}
        preview={preview && { cardIds: selectedIds, result: preview }}
        challengeRule={challengeId && t.challengeRules[challengeId]}
        lastPlayed={selectedIds.length === 0 ? played : null}
        lastSacrifice={selectedIds.length === 0 ? sacrificed : null}
        discardMoney={selectedIds.length === 0 ? discardMoney : 0}
        step={step}
        onSkip={skip}
        nextAction={
          nextAction
            ? {
                label: nextAction === 'nextRound' ? t.game.nextRound : t.game.continueInEndless,
                onClick: () => dispatchAfterReward({ type: nextAction }),
              }
            : undefined
        }
      />

      <ModifierBar
        modifiers={game.modifiers}
        canReorder={isPlaying || status === 'roundWon'}
        onReorder={(modifierIds) => dispatch({ type: 'reorderModifiers', modifierIds })}
      />

      {isPlaying && (
        <CardHand
          cards={sortCards(
            game.deck.filter(({ id }) => game.hand.includes(id)),
            sortKey,
          )}
          selectedIds={selectedIds}
          limit={config.maxSelectedCards}
          onSelect={select}
        />
      )}

      {!isPlaying && isAnimating ? null : game.rewardOptions.length > 0 ? (
        <RewardPicker
          game={game}
          onChoose={(optionIndex) => {
            rewardClosedAt.current = performance.now()
            dispatch({ type: 'chooseReward', optionIndex })
          }}
        />
      ) : isPlaying ? (
        <div className="flex flex-col items-center gap-2">
          <p
            ref={statusRef}
            tabIndex={-1}
            aria-live="polite"
            className="min-h-5 text-center text-sm text-muted-foreground outline-none"
          >
            {t.game.selectedCount(
              selectedIds.length,
              selectedIds.length === config.maxSelectedCards,
            )}{' '}
            {error && <span id="action-hint">{getErrorMessage(error, config, t)}</span>}
          </p>
          <div className="grid w-full max-w-xl grid-cols-6 gap-2 sm:grid-cols-5">
            <Button
              className={topButtonClass}
              disabled={playError !== null}
              aria-describedby={playError ? 'action-hint' : undefined}
              onClick={() => submit('playHand')}
            >
              {t.game.playHand}
            </Button>
            <Button
              variant="secondary"
              className={topButtonClass}
              disabled={discardError !== null}
              aria-describedby={discardError ? 'action-hint' : undefined}
              onClick={() => submit('discardHand')}
            >
              {t.game.discard}
            </Button>
            <SacrificeDialog
              game={game}
              cardIds={selectedIds}
              className={topButtonClass}
              onSacrifice={(evolvedCardIds, evolutionId) => {
                const action = { type: 'sacrificeHand', evolvedCardIds, evolutionId } as const
                if (dispatch({ ...action, cardIds: selectedIds }) === null) clear()
              }}
              onDone={() => statusRef.current?.focus()}
            />
            <Button
              variant="outline"
              className={bottomButtonClass}
              disabled={selectedIds.length === 0}
              onClick={clear}
            >
              {t.game.clear}
            </Button>
            <Button
              variant="outline"
              className={bottomButtonClass}
              onClick={() => setSortKey(sortKey === 'rank' ? 'suit' : 'rank')}
            >
              {sortKey === 'rank' ? t.game.sortBySuit : t.game.sortByRank}
            </Button>
          </div>
        </div>
      ) : status === 'roundWon' ? (
        <>
          {game.nextOpponentId && <NextOpponent game={game} definitionId={game.nextOpponentId} />}
          <ContractPanel game={game} onAction={dispatchAfterReward} />
          {game.shop && <ShopPanel game={game} shop={game.shop} onAction={dispatchAfterReward} />}
        </>
      ) : (
        <div className="flex flex-wrap justify-center gap-2">
          <Button
            autoFocus={!nextAction}
            variant={nextAction ? 'outline' : 'default'}
            className="h-11 px-6"
            onClick={() => restart({ config: challengeId ? config : createNextRunConfig() })}
          >
            {t.game.newRun}
          </Button>
          <Button variant="outline" className="h-11 px-6" onClick={() => restart(game)}>
            {t.game.replaySeed}
          </Button>
        </div>
      )}
    </>
  )
}
