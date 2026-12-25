import { BookOpen, History, Layers } from 'lucide-react'
import { useReducedMotionConfig } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { PageLayout } from '@/app/page-layout'
import { playSound } from '@/audio/play-sound'
import { CardHand } from '@/components/cards/card-hand'
import { Button } from '@/components/ui/button'
import { challenges, getChallenge } from '@/content/challenges'
import {
  applyAction,
  getTargetScore,
  previewHand,
  type GameAction,
  type GameConfig,
  type GameEvent,
  type GameState,
} from '@/engine'
import { DeckView } from '@/features/gameplay/deck-view'
import { formatCompact } from '@/features/gameplay/format-number'
import { HandGuide } from '@/features/gameplay/hand-guide'
import { InfoDialog } from '@/features/gameplay/info-dialog'
import { getErrorMessage } from '@/features/gameplay/labels'
import { ModifierBar } from '@/features/gameplay/modifier-bar'
import { PlayArea } from '@/features/gameplay/play-area'
import { RewardPicker } from '@/features/gameplay/reward-picker'
import { RunHistory } from '@/features/gameplay/run-history'
import { ShopPanel } from '@/features/gameplay/shop-panel'
import { sortCards, type SortKey } from '@/features/gameplay/sort-cards'
import { useSelectionStore } from '@/features/gameplay/selection-store'
import { useScoreSequence } from '@/features/gameplay/use-score-sequence'
import { useGameStore } from '@/stores/game-store'

const slideEvents: GameEvent['type'][] = ['CARDS_DRAWN', 'SHOP_REROLLED', 'CARD_REMOVED']

/** Long enough to ignore the second tap of a double tap. */
const DOUBLE_TAP_MS = 400

type NextAction = 'nextRound' | 'continueRun'

const nextActionLabels: Record<NextAction, string> = {
  nextRound: 'Next round',
  continueRun: 'Continue in Endless',
}

export function GameplayPage() {
  const game = useGameStore((state) => state.game)

  useEffect(() => {
    // Returning to this page continues the current run.
    const store = useGameStore.getState()
    if (!store.game) store.startRun()
  }, [])

  return (
    <PageLayout title="Gameplay" actions={game && <RunInfo game={game} />}>
      {game && <Game key={game.runId} game={game} />}
    </PageLayout>
  )
}

/** Read-only details of the run, in the page header. */
function RunInfo({ game }: { game: GameState }) {
  const actions = useGameStore((state) => state.actions)

  return (
    <>
      <InfoDialog
        label="Deck"
        icon={Layers}
        title="Your deck"
        description="Dimmed cards are already drawn in this round. All cards return in the next round."
      >
        <DeckView game={game} />
      </InfoDialog>
      <InfoDialog
        label="Guide"
        icon={BookOpen}
        title="Poker hands"
        description="Strongest first. The base score is chips × multiplier. Scoring cards add their chips. A Wild card counts as every suit."
      >
        <HandGuide game={game} />
      </InfoDialog>
      <InfoDialog
        label="History"
        icon={History}
        title="Run history"
        description="Every hand, discard, reward, and purchase in this run. Latest first."
      >
        <RunHistory game={game} actions={actions} />
      </InfoDialog>
    </>
  )
}

function Game({ game }: { game: GameState }) {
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
  const challenge = challengeId && challenges[challengeId]
  const isEndless = game.round > config.rounds.length

  const soundedBatchId = useRef(eventBatch?.id)
  useEffect(() => {
    if (!eventBatch || isAnimating || soundedBatchId.current === eventBatch.id) return
    soundedBatchId.current = eventBatch.id
    const types = eventBatch.events.map(({ type }) => type)
    if (types.includes('RUN_LOST')) playSound('lose')
    else if (types.includes('ROUND_WON')) playSound('win')
    else if (types.includes('REWARD_CHOSEN') || types.includes('ITEM_BOUGHT')) playSound('reward')
    else if (types.some((type) => slideEvents.includes(type))) playSound('slide')
  }, [eventBatch, isAnimating])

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
  const restart = (options?: { seed?: string; config: GameConfig }) => {
    clear()
    startRun(options)
  }

  const canDo = (type: NextAction) => !isAnimating && applyAction(game, { type }).ok
  const nextAction = canDo('nextRound') ? 'nextRound' : canDo('continueRun') ? 'continueRun' : null

  const preview = previewHand(game, selectedIds)
  const targetScore = getTargetScore(config, game.round)
  // The score rises when the animation ends, although the game state is already final.
  const shownScore = isAnimating && played ? game.score - played.result.finalScore : game.score
  const stats = [
    { label: 'Round', value: isEndless ? game.round : `${game.round}/${config.rounds.length}` },
    { label: 'Target', value: formatCompact(targetScore) },
    { label: 'Score', value: formatCompact(shownScore) },
    { label: 'Hands', value: game.playsRemaining },
    { label: 'Discards', value: game.discardsRemaining },
  ]

  return (
    <>
      <div className="sticky top-0 z-10 overflow-hidden rounded-xl border bg-card">
        <dl className="grid grid-cols-5 divide-x">
          {stats.map(({ label, value }) => (
            <div key={label} className="px-1 py-2 text-center max-[360px]:px-0 sm:p-3">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="font-semibold tabular-nums max-[360px]:text-sm sm:text-lg">{value}</dd>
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
          Cards drawn{' '}
          <span className="font-semibold text-foreground tabular-nums">
            {game.deck.length - game.drawPile.length}/{game.deck.length}
          </span>
        </span>
        {challenge && (
          <span className="text-center">
            <span className="font-semibold text-primary">{challenge.name}</span>
            <span className="max-sm:hidden">: {challenge.rule}</span>
          </span>
        )}
        <span>
          Money <span className="font-semibold text-foreground tabular-nums">${game.money}</span>
        </span>
      </p>

      <PlayArea
        game={game}
        preview={preview && { cardIds: selectedIds, result: preview }}
        challengeRule={challenge?.rule}
        lastPlayed={selectedIds.length === 0 ? played : null}
        step={step}
        onSkip={skip}
        nextAction={
          nextAction
            ? {
                label: nextActionLabels[nextAction],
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
          <p aria-live="polite" className="min-h-5 text-center text-sm text-muted-foreground">
            {selectedIds.length} selected
            {selectedIds.length === config.maxSelectedCards && ', the maximum'}.{' '}
            {error && <span id="action-hint">{getErrorMessage(error, config)}</span>}
          </p>
          <div className="grid w-full max-w-md grid-cols-2 gap-2 sm:grid-cols-4">
            <Button
              className="h-11"
              disabled={playError !== null}
              aria-describedby={playError ? 'action-hint' : undefined}
              onClick={() => submit('playHand')}
            >
              Play hand
            </Button>
            <Button
              variant="secondary"
              className="h-11"
              disabled={discardError !== null}
              aria-describedby={discardError ? 'action-hint' : undefined}
              onClick={() => submit('discardHand')}
            >
              Discard
            </Button>
            <Button
              variant="outline"
              className="h-11"
              disabled={selectedIds.length === 0}
              onClick={clear}
            >
              Clear
            </Button>
            <Button
              variant="outline"
              className="h-11"
              onClick={() => setSortKey(sortKey === 'rank' ? 'suit' : 'rank')}
            >
              Sort by {sortKey === 'rank' ? 'suit' : 'rank'}
            </Button>
          </div>
        </div>
      ) : status === 'roundWon' ? (
        game.shop && <ShopPanel game={game} shop={game.shop} onAction={dispatchAfterReward} />
      ) : (
        <div className="flex flex-wrap justify-center gap-2">
          <Button
            autoFocus={!nextAction}
            variant={nextAction ? 'outline' : 'default'}
            className="h-11 px-6"
            onClick={() => restart(challenge && { config })}
          >
            New run
          </Button>
          <Button variant="outline" className="h-11 px-6" onClick={() => restart(game)}>
            Replay same seed
          </Button>
        </div>
      )}
    </>
  )
}
