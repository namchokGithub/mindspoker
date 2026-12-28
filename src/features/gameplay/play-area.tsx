import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react'

import { CardFace } from '@/components/cards/card-face'
import {
  FLIGHT_INTERVAL,
  flyFrom,
  getCardElements,
  getCardPlaces,
  LAUNCH_DELAY,
  turnCard,
  type CardPlaces,
} from '@/components/cards/card-flight'
import { getCardEffectName, getCardName } from '@/components/cards/card-name'
import { ScoreFactors } from '@/components/compendium/score-factors'
import { RollingNumber } from '@/components/rolling-number'
import {
  EVOLUTION_PEAK,
  type CardEffects,
  type PlayImpact,
} from '@/components/scene/card-effects-layer'
import type { TableBurst, TableSigil } from '@/components/scene/table-effects-layer'
import { Button } from '@/components/ui/button'
import { getEvolution } from '@/content/evolutions'
import {
  type Card,
  type EffectSource,
  type GameEvent,
  type GameState,
  type ScoringResult,
  type ScoringStep,
} from '@/engine'
import { DrawOptions } from '@/features/gameplay/draw-options'
import { HandMemo, type ComparedHand as ShownHand } from '@/features/gameplay/hand-memo'
import { PokerTable } from '@/features/gameplay/poker-table'
import { getContributions, type Contribution } from '@/features/gameplay/score-breakdown'
import type { DrawChoice } from '@/features/gameplay/use-draw-choice'
import type { EvolutionPhase } from '@/features/gameplay/use-evolution'
import type { Messages } from '@/i18n/en'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'
import { getModifierName } from '@/features/gameplay/modifier-text'

/** In seconds. Its middle is at `EVOLUTION_PEAK`. */
const EVOLUTION_TURN = 0.8

type Sacrifice = Extract<GameEvent, { type: 'HAND_SACRIFICED' }>

interface PlayAreaProps {
  game: GameState
  /** The selected hand before it is played. */
  preview: ShownHand | null
  lastPlayed: ShownHand | null
  /** Shown until the player selects a card. */
  lastSacrifice: Sacrifice | null
  /** Undefined when the sacrificed cards have their new look. */
  evolution: EvolutionPhase | undefined
  /** Where the cards on the table are. */
  cardsRef: RefObject<HTMLUListElement | null>
  handRef: RefObject<HTMLElement | null>
  /** The pile on the table, and how many cards it has. */
  deckRef: RefObject<HTMLDivElement | null>
  drawPileCount: number
  /** Money earned by the last discard. Shown until the player selects a card. */
  discardMoney: number
  /** The scoring step being shown, or undefined when there is no animation. */
  step: ScoringStep | undefined
  canSkip: boolean
  /** How much the play matters, while its final score is new. */
  impact: PlayImpact | undefined
  burst: TableBurst | null
  sigil: TableSigil | null
  /** A new id lets the played or sacrificed cards fly to the table. */
  playId: number | undefined
  /** Where those cards were. Empty when the page did not see them leave. */
  playedPlacesRef: RefObject<CardPlaces>
  cardEffectsRef: RefObject<CardEffects | null>
  onSkip: () => void
  /** Shown instead of the played cards, until the player has chosen new cards after a discard. */
  drawChoice: DrawChoice | null
  drawOptionsRef: RefObject<HTMLUListElement | null>
  onChooseDraw: (slot: number) => void
  onChooseRest: () => void
  /** The remembered hand, if all its cards are still in the hand. */
  memo: ShownHand | null
  onRemember: () => void
  onRecall: () => void
}

function getHandLabel({ handType, handLevel }: ScoringResult, t: Messages): string {
  return t.handNames[handType] + t.levelSuffix(handLevel)
}

function getSourceName(source: EffectSource, { deck, modifiers }: GameState, t: Messages): string {
  return source.type === 'card'
    ? getCardEffectName(
        deck.find(({ id }) => id === source.cardId)!,
        t,
      )!
    : getModifierName(modifiers.find(({ id }) => id === source.modifierId)!.definitionId, t)
}

/** What a step adds. Empty for the first step, which only shows the hand. */
function getChangeText(step: ScoringStep, t: Messages): string {
  switch (step.type) {
    case 'base':
      return ''
    case 'card':
      return t.effects.addChips(step.after.chips - step.before.chips)
    case 'retrigger':
      return t.effects.again
    case 'effect':
      return t.effects[step.operation](step.amount)
  }
}

function getStepLabel(
  step: ScoringStep,
  result: ScoringResult,
  game: GameState,
  t: Messages,
): string {
  if (step.type === 'base') return getHandLabel(result, t)
  const text = getChangeText(step, t)
  return step.type === 'card' ? text : `${getSourceName(step.source, game, t)}: ${text}`
}

interface ScoreNumbersProps {
  chips: number
  multiplier: number
  /** Missing during the scoring steps. */
  finalScore?: number
  /** The numbers jump when a step raises them. */
  isScoring: boolean
  impact?: PlayImpact
}

/** The same element for the preview, the steps, and the result, so its numbers keep counting. */
function ScoreNumbers({ chips, multiplier, finalScore, isScoring, impact }: ScoreNumbersProps) {
  return (
    <>
      <ScoreFactors
        chips={<RollingNumber value={chips} pops={isScoring} />}
        multiplier={<RollingNumber value={multiplier} pops={isScoring} />}
      />
      {finalScore !== undefined && (
        <>
          {' = '}
          <strong
            data-score="final"
            className={cn(
              'inline-block origin-left text-gold transition-transform duration-300 motion-reduce:transition-none',
              impact === 'strong' && 'scale-115',
              impact === 'legendary' && 'scale-135 text-gold-light',
            )}
          >
            <RollingNumber value={finalScore} duration={0.4} />
          </strong>
        </>
      )}
    </>
  )
}

/** What the lines below the cards say. Every line keeps its height when it is empty. */
interface TableText {
  label: ReactNode
  score?: ReactNode
  /** What special cards and modifiers added to the score. */
  contributions?: Contribution[]
}

function getTableText(
  {
    game,
    preview,
    lastPlayed,
    lastSacrifice,
    discardMoney,
    step,
    impact,
    drawChoice,
  }: PlayAreaProps,
  t: Messages,
): TableText {
  const result = (preview ?? lastPlayed)?.result
  if (result && step) {
    return {
      label: getStepLabel(step, result, game, t),
      score: <ScoreNumbers chips={step.after.chips} multiplier={step.after.multiplier} isScoring />,
    }
  }
  if (result) {
    return {
      label: (
        <>
          <span className="font-normal">{preview ? t.table.selected : t.table.lastPlayed}: </span>
          {getHandLabel(result, t)}
        </>
      ),
      score: (
        <ScoreNumbers
          chips={result.totalChips}
          multiplier={result.multiplier}
          finalScore={result.finalScore}
          isScoring={false}
          impact={impact}
        />
      ),
      contributions: getContributions(result, game, t),
    }
  }
  if (lastSacrifice) {
    return {
      label: t.sacrifice.done(t.handNames[lastSacrifice.handType]),
      score: (
        <span className="text-[0.8em] text-gold">
          {t.sacrifice.evolved(
            lastSacrifice.evolvedCardIds.length,
            t.evolutionNames[getEvolution(lastSacrifice.evolutionId).id],
          )}
        </span>
      ),
    }
  }
  return {
    label: drawChoice
      ? drawChoice.remaining > 0
        ? t.table.chooseCards(drawChoice.remaining)
        : t.table.cardsChosen
      : game.status === 'playing' && t.table.empty,
    score: discardMoney > 0 && (
      <span className="text-[0.8em] text-gold">
        {t.evolutionNames.tribute}: {t.effects.addMoney(discardMoney)}
      </span>
    ),
  }
}

/** The cards on the table and their score. Its rows never move or grow. */
export function PlayArea(props: PlayAreaProps) {
  const t = useMessages()
  const { game, preview, lastPlayed, lastSacrifice, step, canSkip, burst, sigil, onSkip } = props
  const {
    evolution,
    cardsRef,
    handRef,
    deckRef,
    drawPileCount,
    playId,
    playedPlacesRef,
    cardEffectsRef,
  } = props
  const { drawChoice, drawOptionsRef, onChooseDraw, onChooseRest } = props
  const { memo, onRemember, onRecall } = props
  const shown = preview ?? lastPlayed
  const { label, score, contributions = [] } = getTableText(props, t)
  const activeCardId =
    step?.type === 'card' || step?.type === 'retrigger'
      ? step.cardId
      : step?.type === 'effect'
        ? step.card?.cardId
        : undefined

  return (
    <section aria-label={t.table.label} aria-live={step ? 'off' : 'polite'} className="h-full">
      <PokerTable burst={burst} sigil={sigil} deckRef={deckRef} drawPileCount={drawPileCount}>
        <div className="table-rows isolate">
          {drawChoice ? (
            <DrawOptions
              listRef={drawOptionsRef}
              deckRef={deckRef}
              cardEffectsRef={cardEffectsRef}
              choice={drawChoice}
              deck={game.deck}
              onChoose={onChooseDraw}
            />
          ) : (
            <TableCards
              listRef={cardsRef}
              label={preview ? t.table.selectedCards : t.table.playedCards}
              cards={((shown ?? lastSacrifice)?.cardIds ?? []).map((cardId) =>
                game.deck.find(({ id }) => id === cardId)!,
              )}
              slotCount={game.config.maxSelectedCards}
              highlightedCardIds={
                shown?.result.scoringCardIds ?? lastSacrifice?.evolvedCardIds ?? []
              }
              isPreview={preview !== null}
              evolution={!shown && lastSacrifice ? evolution : undefined}
              activeCardId={activeCardId}
              activeText={step && getChangeText(step, t)}
              stepId={burst?.id}
              handRef={handRef}
              playId={playId}
              playedPlacesRef={playedPlacesRef}
              cardEffectsRef={cardEffectsRef}
            />
          )}
          <p className="max-w-full self-center truncate px-2 text-[length:clamp(0.875rem,min(7cqh,4.2cqw),1.25rem)] leading-tight font-semibold">
            {label}
          </p>
          <p
            data-score="table"
            className={cn(
              'relative self-center px-2 whitespace-nowrap font-score text-[length:clamp(1.125rem,min(10cqh,5.6cqw),2.25rem)] leading-tight font-bold tabular-nums',
              // Shade between the sigil and the text.
              'before:absolute before:-inset-x-[max(2rem,9cqw)] before:-top-[11cqh] before:-bottom-[7cqh] before:-z-10 before:bg-radial before:from-hall-shadow/90 before:from-35% before:to-transparent before:to-70% before:transition-opacity before:duration-500',
              !sigil && 'before:opacity-0',
            )}
          >
            {score}
          </p>
          {/* On the half table, the room on the right is for the chips and `DeckPile`, whose place and
              width are in the second part. */}
          <div className="group/row relative flex w-full max-w-[min(100%,max(20rem,165cqh))] items-center gap-2 pr-[max(2.75rem,calc(3.5cqw+min(11.8cqw,14cqh)+0.25rem))] pl-2 racetrack:pr-2">
            <HandMemo
              memo={memo}
              selected={preview}
              deck={game.deck}
              isActive={game.status === 'playing' && !canSkip && !drawChoice}
              tableRef={cardsRef}
              onRemember={onRemember}
              onRecall={onRecall}
            />
            {canSkip ? (
              <Button
                variant="ghost"
                className="absolute left-1/2 h-11 min-w-24 -translate-x-1/2 px-6"
                onClick={onSkip}
              >
                {t.table.skip}
              </Button>
            ) : drawChoice ? (
              <Button
                variant="outline"
                className={cn(
                  'absolute left-1/2 h-11 min-w-24 -translate-x-1/2 px-6',
                  drawChoice.remaining === 0 && 'invisible',
                )}
                onClick={onChooseRest}
              >
                {t.table.chooseForMe}
              </Button>
            ) : (
              contributions.length > 0 && (
                // Focusable, so the list can be scrolled with the keyboard.
                <ul
                  tabIndex={0}
                  aria-label={t.table.breakdown}
                  className="flex max-h-full min-w-0 flex-1 flex-wrap content-start justify-center gap-x-3 self-start overflow-y-auto rounded-md mask-[linear-gradient(to_bottom,black_calc(100%-0.75rem),transparent)] pb-3 text-xs outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset wide:text-sm"
                >
                  {contributions.map(({ id, text }) => (
                    <li key={id}>{text}</li>
                  ))}
                </ul>
              )
            )}
          </div>
        </div>
      </PokerTable>
    </section>
  )
}

interface TableCardsProps extends Pick<
  PlayAreaProps,
  'handRef' | 'playId' | 'playedPlacesRef' | 'cardEffectsRef'
> {
  listRef: RefObject<HTMLUListElement | null>
  label: string
  cards: Card[]
  /** Empty slots show how many cards can be selected. */
  slotCount: number
  /** Other cards are dimmed. */
  highlightedCardIds: string[]
  activeCardId: string | undefined
  /** Faint, because the cards are still in the hand. */
  isPreview: boolean
  /** The highlighted cards evolve after they arrive. */
  evolution: EvolutionPhase | undefined
  /** Rises above the active card. */
  activeText: string | undefined
  stepId: string | undefined
}

function TableCards({
  listRef,
  label,
  cards,
  slotCount,
  highlightedCardIds,
  activeCardId,
  isPreview,
  evolution,
  activeText,
  stepId,
  handRef,
  playId,
  playedPlacesRef,
  cardEffectsRef,
}: TableCardsProps) {
  const t = useMessages()
  const isStill = useReducedMotionConfig() === true
  const hasOldLook = evolution === 'arriving' || evolution === 'glowing'

  const cardIds = cards.map(({ id }) => id)
  const seenIds = useRef<string[]>([])

  useLayoutEffect(() => {
    const before = seenIds.current
    seenIds.current = cardIds
    const playedPlaces = playedPlacesRef.current
    playedPlacesRef.current = new Map()
    if (isStill) return
    const isPlayed = playedPlaces.size > 0
    const newIds = cardIds.filter((id) => !before.includes(id))
    // A selected card is on the table and in the hand. When a play is over, its cards are in no hand.
    const places = isPlayed
      ? playedPlaces
      : isPreview
        ? getCardPlaces(handRef.current, newIds)
        : new Map<string, DOMRect>()
    getCardElements(listRef.current, [...places.keys()]).forEach((element, index) => {
      const from = places.get(element.dataset.cardId!)!
      // Selecting happens often, so only a play turns the card around.
      const turn = isPlayed ? 'spin' : 'lean'
      const launch = isPlayed && !evolution ? LAUNCH_DELAY : 0
      flyFrom(element, from, launch + index * FLIGHT_INTERVAL, turn, cardEffectsRef.current)
    })
    // When a card before them is gone, the others move to their new slots.
    if (isPreview && !isPlayed) {
      cards.forEach(({ id }, slot) => {
        const oldSlot = before.indexOf(id)
        if (oldSlot === -1 || oldSlot === slot) return
        const [element] = getCardElements(listRef.current, [id])
        const from = listRef.current!.children[oldSlot].getBoundingClientRect()
        flyFrom(element, from, 0, null, null)
      })
    }
    // Only other cards or a new play move.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardIds.join(), playId])

  useEffect(() => {
    if (evolution !== 'glowing') return
    const elements = getCardElements(listRef.current, highlightedCardIds)
    cardEffectsRef.current?.evolve(elements.map((element) => element.getBoundingClientRect()))
    for (const element of elements)
      turnCard(element, 'change', EVOLUTION_PEAK - EVOLUTION_TURN / 2, EVOLUTION_TURN)
    // Only the start of the phase plays the light. The cards are the same during all phases.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [evolution])

  return (
    // Not announced, because the hand buttons and the score already are. A card that leaves the hand
    // must not catch the next tap there.
    <ul
      ref={listRef}
      aria-label={label}
      aria-live="off"
      className="pointer-events-none flex gap-[min(1.6cqw,0.75rem)]"
    >
      {cards.map((card) => (
        <li
          key={card.id}
          aria-label={getCardName(card, t)}
          className={cn(
            // The light of a seal must be above the next cards.
            'relative w-(--table-card) transition-transform duration-150 motion-reduce:transition-none has-data-playing:z-10',
            !highlightedCardIds.includes(card.id) && 'brightness-60',
            isPreview && 'opacity-90',
            card.id === activeCardId && 'z-10 -translate-y-1 wide:-translate-y-2',
          )}
        >
          <span data-card-id={card.id} className="relative block">
            {/* Only around the card, so it does not change the colors of the card and its seal. */}
            <span
              aria-hidden
              className={cn(
                'absolute inset-0 rounded-card shadow-[0_0_1.5rem_0.375rem_var(--gold)] transition-opacity',
                card.id === activeCardId ? 'duration-75' : 'opacity-0 duration-500',
              )}
            />
            <CardFace
              // The game state already has the evolved card.
              card={
                hasOldLook && highlightedCardIds.includes(card.id)
                  ? { ...card, evolutionId: undefined }
                  : card
              }
              className={cn(card.id === activeCardId && 'ring-3 ring-gold')}
            />
          </span>
          <AnimatePresence>
            {card.id === activeCardId && activeText && (
              <motion.span
                key={stepId}
                aria-hidden
                initial={{ x: '-50%', y: 10, scale: 0.6, opacity: 0 }}
                animate={{ x: '-50%', y: 0, scale: 1, opacity: 1 }}
                exit={{ x: '-50%', y: -18, opacity: 0, transition: { duration: 0.3 } }}
                transition={{ type: 'spring', stiffness: 700, damping: 24 }}
                className="absolute bottom-[97%] left-1/2 z-10 rounded-full border border-gold/60 bg-background/90 px-2 font-score text-[length:clamp(0.8125rem,calc(var(--table-card)*0.24),1.25rem)] leading-normal font-bold whitespace-nowrap text-gold-light"
              >
                {activeText}
              </motion.span>
            )}
          </AnimatePresence>
        </li>
      ))}
      {Array.from({ length: Math.max(slotCount - cards.length, 0) }, (_, index) => (
        <li
          key={index}
          aria-hidden
          className="aspect-5/7 w-(--table-card) rounded-card border border-dashed border-card-edge/50 bg-background/15"
        />
      ))}
    </ul>
  )
}
