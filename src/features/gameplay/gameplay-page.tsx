import { useReducedMotionConfig } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { playSound } from '@/audio/play-sound'
import { CardDefs } from '@/components/cards/card-defs'
import {
  getCardElements,
  getCardPlaces,
  LAUNCH_DELAY,
  type CardPlaces,
} from '@/components/cards/card-flight'
import { CardHand } from '@/components/cards/card-hand'
import { prepareCardPictures } from '@/components/cards/card-pictures'
import { playSealAway } from '@/components/cards/play-seal'
import { CardEffectsLayer, type CardEffects } from '@/components/scene/card-effects-layer'
import { PalaceBackdrop } from '@/components/scene/palace-backdrop'
import type { TableSigil } from '@/components/scene/table-effects-layer'
import { getChallenge } from '@/content/challenges'
import { getClass } from '@/content/classes'
import {
  getRaise,
  previewHand,
  type GameConfig,
  type GameEvent,
  type GameState,
  type ScoringStep,
} from '@/engine'
import { ActionBar } from '@/features/gameplay/action-bar'
import { GameStage, PHONE_LANDSCAPE, WIDE } from '@/features/gameplay/game-stage'
import { ModifierBar } from '@/features/gameplay/modifier-bar'
import { PlayArea } from '@/features/gameplay/play-area'
import { QuestNotice, type QuestResults } from '@/features/gameplay/quest-notice'
import { RunHeader } from '@/features/gameplay/run-header'
import { RunStats } from '@/features/gameplay/run-stats'
import { SelectionHint } from '@/features/gameplay/selection-hint'
import { useSelectionStore } from '@/features/gameplay/selection-store'
import { getPlayImpact } from '@/features/gameplay/play-impact'
import { getSigilDesign } from '@/features/gameplay/sigil-design'
import { sortCards, type SortKey } from '@/features/gameplay/sort-cards'
import { SoundButton } from '@/features/gameplay/sound-button'
import { StageOverlay } from '@/features/gameplay/stage-overlay'
import { getStagePhase } from '@/features/gameplay/stage-phase'
import { StageStatus } from '@/features/gameplay/stage-status'
import { Tutorial } from '@/features/gameplay/tutorial'
import { useEvolution } from '@/features/gameplay/use-evolution'
import { useGameSounds } from '@/features/gameplay/use-game-sounds'
import { useScoreSequence } from '@/features/gameplay/use-score-sequence'
import { useDrawChoice } from '@/features/gameplay/use-draw-choice'
import { useScoringLights } from '@/features/gameplay/use-scoring-lights'
import { useMessages } from '@/i18n/use-messages'
import { useMediaQuery } from '@/lib/use-media-query'
import { useGameStore } from '@/stores/game-store'
import { createNextRunConfig } from '@/stores/next-run-config'
import { getActiveProfile, useProfilesStore } from '@/stores/profiles-store'

type EventBatch = NonNullable<ReturnType<typeof useGameStore.getState>['eventBatch']>

const roundEndEvents: GameEvent['type'][] = ['ROUND_WON', 'RUN_WON', 'RUN_LOST']

function getQuestResults(batch: EventBatch): QuestResults | null {
  const results = {
    quests: batch.completedQuests,
    completedChapters: batch.completedChapters,
    completedClassChapters: batch.completedClassChapters,
    hasWonRun: batch.events.some(({ type }) => type === 'RUN_WON'),
  }
  const isEmpty =
    !results.hasWonRun &&
    results.quests.length +
      results.completedChapters.length +
      results.completedClassChapters.length ===
      0
  return isEmpty ? null : results
}

function getDiscardMoney(events: GameEvent[]): number {
  return events.reduce(
    (total, event) =>
      event.type === 'EFFECT_TRIGGERED' && event.outcome.type === 'addMoney'
        ? total + event.outcome.amount
        : total,
    0,
  )
}

/** The cards with an effect in these events. */
function getCardSourceIds(events: GameEvent[]): string[] {
  return events.flatMap((event) =>
    event.type === 'EFFECT_TRIGGERED' && event.source.type === 'card' ? [event.source.cardId] : [],
  )
}

/** Everything that a play earned, which the player sees after the scoring. */
function getPlayMoney(events: GameEvent[]): number {
  return events.reduce((total, event) => {
    if (event.type === 'MONEY_EARNED') return total + event.amount
    if (event.type === 'OPPONENT_BEATEN') return total + event.money
    if (event.type === 'CONTRACT_COMPLETED') return total + event.payout
    return total
  }, 0)
}

export function GameplayPage() {
  const game = useGameStore((state) => state.game)

  useEffect(prepareCardPictures, [])

  useEffect(() => {
    // Returning to this page continues the current run.
    const store = useGameStore.getState()
    if (!store.game) store.startRun({ config: createNextRunConfig() })
  }, [])

  return (
    <>
      <PalaceBackdrop isQuiet hasPlayEffects />
      <CardDefs />
      {game && <Game key={game.runId} game={game} />}
    </>
  )
}

function getActiveModifierId(step: ScoringStep | undefined) {
  if (step?.type !== 'effect' && step?.type !== 'retrigger') return undefined
  return step.source.type === 'modifier' ? step.source.modifierId : undefined
}

function Game({ game }: { game: GameState }) {
  const t = useMessages()
  const [sortKey, setSortKey] = useState<SortKey>('rank')
  const { selectedIds, toggle, select: selectAll, clear } = useSelectionStore()
  const [memo, setMemo] = useState<{ round: number; cardIds: string[] } | null>(null)
  const eventBatch = useGameStore((state) => state.eventBatch)
  const dispatch = useGameStore((state) => state.dispatch)
  const startRun = useGameStore((state) => state.startRun)
  const isPhoneLandscape = useMediaQuery(PHONE_LANDSCAPE)
  const isWide = useMediaQuery(WIDE)
  const needsTutorial = useProfilesStore((state) => getActiveProfile(state)?.needsTutorial)

  const { config, opponent } = game
  const isPlaying = game.status === 'playing'
  const challengeId = getChallenge(config)
  const classId = getClass(config)

  const isInstant = useReducedMotionConfig() === true
  const { played, stage, step, progress, burst, skip } = useScoreSequence(eventBatch, isInstant)
  const isAnimating = stage === 'counting' || stage === 'delivering'
  const sacrificed = eventBatch?.events.find((event) => event.type === 'HAND_SACRIFICED') ?? null
  const evolution = useEvolution(sacrificed ? eventBatch?.id : undefined, isInstant)

  const drawnPlacesRef = useRef<CardPlaces>(new Map())
  const drawOptionsRef = useRef<HTMLUListElement>(null)
  const draw = useDrawChoice(eventBatch, game.drawPile.length, (drawnIds) => {
    const options = drawOptionsRef.current
    drawnPlacesRef.current = getCardPlaces(options, drawnIds)
    // The button that has the focus goes away.
    if (options?.contains(document.activeElement)) hintRef.current?.focus()
  })

  const [openedBatchId] = useState(eventBatch?.id)
  const [seenVictoryId, setSeenVictoryId] = useState(eventBatch?.id)
  const phase = getStagePhase(game, {
    isAnimating: stage !== undefined,
    hasSeenVictory:
      seenVictoryId === eventBatch?.id ||
      !eventBatch?.events.some(({ type }) => type === 'ROUND_WON'),
  })

  const wonCelebration = { victory: 'round', runWon: 'run' } as const
  const celebration =
    (phase === 'victory' || phase === 'runWon') && eventBatch?.id !== openedBatchId
      ? wonCelebration[phase]
      : undefined

  // At the end of a round, the overlay shows these. A notice would cover its title.
  const hasEndedRound = eventBatch?.events.some(({ type }) => roundEndEvents.includes(type))
  const questResults = eventBatch && getQuestResults(eventBatch)

  const reveal = eventBatch?.events.find((event) => event.type === 'OPPONENT_REVEALED')

  // Leaving the page or starting another run removes the old selection.
  useEffect(() => clear, [clear])

  const submit = (type: 'playHand' | 'discardHand') => {
    // Read the latest selection, because rapid clicks can arrive before a render.
    const { selectedIds: cardIds } = useSelectionStore.getState()
    const places = getCardPlaces(handRef.current, cardIds)
    if (dispatch({ type, cardIds }) !== null) return
    clear()
    if (type === 'playHand') {
      playSound('card-play', { delay: isInstant ? 0 : LAUNCH_DELAY })
      playedPlacesRef.current = places
      return
    }
    playSound('card-discard')
    cardEffectsRef.current?.dissolve([...places.values()])
    if (isInstant || !sealLayerRef.current) return
    // The cards are still in the hand until the next render.
    const { events } = useGameStore.getState().eventBatch!
    for (const card of getCardElements(handRef.current, getCardSourceIds(events)))
      playSealAway(sealLayerRef.current, card)
  }
  const discardMoney = eventBatch ? getDiscardMoney(eventBatch.events) : 0
  const hintRef = useRef<HTMLParagraphElement>(null)
  const handRef = useRef<HTMLDivElement>(null)
  const tableCardsRef = useRef<HTMLUListElement>(null)
  const deckRef = useRef<HTMLDivElement>(null)
  const cardEffectsRef = useRef<CardEffects>(null)
  const sealLayerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLElement>(null)
  /** Where the cards on the table were in the hand. */
  const playedPlacesRef = useRef<CardPlaces>(new Map())
  const select = (id: string) => {
    skip()
    evolution.skip()
    draw.finish()
    // The skipped play may have ended the round.
    if (!isPlaying) return
    const before = useSelectionStore.getState().selectedIds
    toggle(id, config.maxSelectedCards)
    const { selectedIds: after } = useSelectionStore.getState()
    if (after === before) playSound('ui-error')
    else playSound(after.length > before.length ? 'card-select' : 'card-deselect')
  }
  const restart = (options: { seed?: string; config: GameConfig }) => {
    clear()
    startRun(options)
  }

  const preview = previewHand(game, selectedIds)
  // A remembered hand is forgotten once one of its cards has left the hand. The round matters,
  // because the same cards can come back in the next one.
  const memoResult =
    memo?.round === game.round && memo.cardIds.every((id) => game.hand.includes(id))
      ? previewHand(game, memo.cardIds)
      : null
  // The answer of the opponent also waits for the animation.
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
  // The result of a contract also waits for the animation.
  const isContractDecided = eventBatch?.events.some(
    ({ type }) => type === 'CONTRACT_COMPLETED' || type === 'CONTRACT_FAILED',
  )
  const shownContract =
    game.contract && isAnimating && isContractDecided
      ? { ...game.contract, status: 'active' as const }
      : game.contract
  // The score rises when the animation ends, although the game state is already final.
  const shownScore = isAnimating && played ? game.score - played.result.finalScore : game.score

  const impact = played ? getPlayImpact(played.result, targetScore) : undefined
  useScoringLights({
    stageRef,
    cardEffectsRef,
    sealLayerRef,
    deck: game.deck,
    scoringCardIds: played?.result.scoringCardIds,
    stage,
    step,
    impact,
    hand: played?.result.handType,
    hasReachedTarget: shownScore >= targetScore,
  })

  useGameSounds({
    batch: eventBatch,
    deck: game.deck,
    phase,
    hasOpponent: opponent !== null,
    stage,
    step,
    hasReachedTarget: shownScore >= targetScore,
    evolution: evolution.phase,
    isInstant,
  })

  const getSigil = (): TableSigil | null => {
    // Without motion there is no sigil, and the score needs no shade.
    if (isInstant) return null
    if (preview) return { ...getSigilDesign(game.deck, preview), stage: 'resting', charge: 0 }
    // After the scoring, the magic is used up.
    if (!played || !isAnimating) return null
    const stage = step ? 'charging' : 'released'
    return { ...getSigilDesign(game.deck, played.result), stage, charge: progress }
  }

  const shownMoney =
    isAnimating && eventBatch ? game.money - getPlayMoney(eventBatch.events) : game.money

  // New cards also wait for the animation, because drawing them shows that the round goes on.
  const waitingCardIds =
    isAnimating && eventBatch
      ? eventBatch.events.flatMap((event) => (event.type === 'CARDS_DRAWN' ? event.cardIds : []))
      : draw.drawnIds
  // Evolved cards are on the table until everyone has seen their new look.
  const awayCardIds = evolution.phase ? (sacrificed?.evolvedCardIds ?? []) : waitingCardIds
  // The controls look the same whether or not the play ended the round.
  const shownGame: GameState =
    isAnimating || draw.choice
      ? { ...game, status: 'playing', drawPile: [...waitingCardIds, ...game.drawPile] }
      : game
  const hint = <SelectionHint game={shownGame} selectedIds={selectedIds} hintRef={hintRef} />

  return (
    <>
      <QuestNotice
        noticeId={eventBatch?.id}
        results={isAnimating || hasEndedRound ? null : questResults}
      />
      <GameStage
        stageRef={stageRef}
        header={
          <RunHeader game={shownGame} isScoring={isAnimating}>
            {!isPhoneLandscape && (
              <p className="flex flex-col leading-tight wide:flex-row wide:items-baseline wide:gap-3">
                <span className="truncate text-sm font-semibold text-gold wide:text-base">
                  {challengeId ? t.challengeNames[challengeId] : classId && t.classNames[classId]}
                </span>
                <span className="font-score font-bold tabular-nums">
                  <span className="sr-only">{t.game.money} </span>${shownMoney}
                </span>
              </p>
            )}
          </RunHeader>
        }
        hud={
          <RunStats
            game={game}
            score={shownScore}
            targetScore={targetScore}
            money={shownMoney}
            isColumn={isPhoneLandscape}
          />
        }
        status={
          <StageStatus
            game={{ ...game, targetScore }}
            opponent={shownOpponent}
            contract={shownContract}
          />
        }
        table={
          <PlayArea
            game={game}
            preview={preview && { cardIds: selectedIds, result: preview }}
            lastPlayed={selectedIds.length === 0 ? played : null}
            lastSacrifice={selectedIds.length === 0 ? sacrificed : null}
            evolution={evolution.phase}
            cardsRef={tableCardsRef}
            handRef={handRef}
            deckRef={deckRef}
            drawPileCount={shownGame.drawPile.length - (draw.choice?.options.length ?? 0)}
            discardMoney={selectedIds.length === 0 ? discardMoney : 0}
            step={step}
            canSkip={isAnimating}
            impact={stage === 'delivering' ? impact : undefined}
            // The sparks behind the cards must not outshine a normal play.
            burst={burst && impact === 'normal' ? { ...burst, size: 'small' } : burst}
            sigil={getSigil()}
            playId={(played ?? sacrificed) ? eventBatch?.id : undefined}
            playedPlacesRef={playedPlacesRef}
            cardEffectsRef={cardEffectsRef}
            onSkip={skip}
            drawChoice={draw.choice}
            drawOptionsRef={drawOptionsRef}
            onChooseDraw={draw.choose}
            onChooseRest={draw.chooseRest}
            memo={memo && memoResult && { cardIds: memo.cardIds, result: memoResult }}
            onRemember={() => {
              setMemo({ round: game.round, cardIds: selectedIds })
              // The player can select the hand to compare at once.
              clear()
            }}
            onRecall={() => {
              if (!memo) return
              evolution.skip()
              selectAll(memo.cardIds)
              playSound('card-select')
            }}
          />
        }
        hint={isWide && hint}
        modifiers={
          <ModifierBar
            modifiers={game.modifiers}
            canReorder={isPlaying && !isAnimating && !draw.choice}
            activeId={getActiveModifierId(step)}
            isVertical={isPhoneLandscape}
            onReorder={(modifierIds) => dispatch({ type: 'reorderModifiers', modifierIds })}
          />
        }
        hand={
          <CardHand
            handRef={handRef}
            deckRef={deckRef}
            tableRef={tableCardsRef}
            drawnPlacesRef={drawnPlacesRef}
            cardEffectsRef={cardEffectsRef}
            leavesToTable={(played ?? sacrificed) !== null}
            cards={sortCards(
              game.deck.filter(({ id }) => game.hand.includes(id) && !awayCardIds.includes(id)),
              sortKey,
            )}
            selectedIds={selectedIds}
            limit={config.maxSelectedCards}
            isActive={shownGame.status === 'playing'}
            onSelect={select}
          />
        }
        actions={
          <div className="flex h-full flex-col gap-(--stage-gap)">
            {isPhoneLandscape && <SoundButton className="self-end" />}
            <div className="min-h-0 flex-1">
              <ActionBar
                game={shownGame}
                selectedIds={selectedIds}
                sortKey={sortKey}
                hint={!isWide && hint}
                onSort={setSortKey}
                onClear={() => {
                  clear()
                  playSound('card-deselect')
                }}
                onSubmit={submit}
                onSacrifice={(evolvedCardIds, evolutionId) => {
                  const action = { type: 'sacrificeHand', evolvedCardIds, evolutionId } as const
                  const places = getCardPlaces(handRef.current, selectedIds)
                  if (dispatch({ ...action, cardIds: selectedIds }) !== null) return
                  clear()
                  playSound('card-play')
                  playedPlacesRef.current = places
                }}
                onSacrificeDone={() => hintRef.current?.focus()}
              />
            </div>
          </div>
        }
      />
      {/* Always empty for React. Only the animations of seals add something for a moment. */}
      <div
        ref={sealLayerRef}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-20 overflow-hidden motion-reduce:hidden"
      />
      <CardEffectsLayer ref={cardEffectsRef} />
      {/* Challenges change the rules, so the tutorial waits for a normal run. */}
      {needsTutorial && !challengeId && phase === 'playing' && (
        <Tutorial
          config={config}
          stageRef={stageRef}
          onFinish={useProfilesStore.getState().finishTutorial}
          onClosed={() => hintRef.current?.focus()}
        />
      )}
      <StageOverlay
        phase={phase}
        celebration={celebration}
        game={game}
        questResults={questResults}
        onAction={dispatch}
        onContinue={() => setSeenVictoryId(eventBatch?.id)}
        onNewRun={() => restart({ config: challengeId ? config : createNextRunConfig() })}
        onReplay={() => restart(game)}
        onClosed={() => hintRef.current?.focus()}
      />
    </>
  )
}
