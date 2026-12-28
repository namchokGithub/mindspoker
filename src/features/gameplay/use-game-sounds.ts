import { useEffect, useRef } from 'react'

import { playMusic } from '@/audio/play-music'
import { playSound } from '@/audio/play-sound'
import type { SoundId } from '@/audio/sound-presets'
import { FLIGHT_DURATION, LAUNCH_DELAY } from '@/components/cards/card-flight'
import { getEnhancement, isAnySuit } from '@/content/enhancements'
import { getEvolution } from '@/content/evolutions'
import type { Card, EffectSource, GameEvent, ScoringStep } from '@/engine'
import type { StagePhase } from '@/features/gameplay/stage-phase'
import type { EvolutionPhase } from '@/features/gameplay/use-evolution'
import type { ScoringStage } from '@/features/gameplay/use-score-sequence'
import type { useGameStore } from '@/stores/game-store'

type EventBatch = ReturnType<typeof useGameStore.getState>['eventBatch']
type EventOf<Type extends GameEvent['type']> = Extract<GameEvent, { type: Type }>

/** Playback rates that rise in the pentatonic scale of the sounds. */
const RISING_PITCHES = [0, 2, 4, 7, 9].map((semitones) => 2 ** (semitones / 12))

/** In seconds after the score has arrived, so each result has a moment of its own. */
const TARGET_DELAY = 0.2
const RESULT_DELAY = 0.8

/** Events with a sound that does not depend on anything else. */
const eventSounds: Partial<Record<GameEvent['type'], SoundId>> = {
  ITEM_BOUGHT: 'shop-buy',
  SHOP_REROLLED: 'shop-reroll',
  CARD_REMOVED: 'shop-remove',
  CONTRACT_ACCEPTED: 'contract-accept',
}

function getSourceSound(source: EffectSource, deck: Card[]): SoundId | undefined {
  if (source.type === 'modifier') return 'effect-modifier'
  const card = deck.find(({ id }) => id === source.cardId)
  if (card?.enhancementId) return `effect-${getEnhancement(card.enhancementId).id}`
  if (card?.evolutionId) return `evolve-${getEvolution(card.evolutionId).id}`
  return undefined
}

function getStepSound(step: ScoringStep, deck: Card[]): SoundId {
  const changesMultiplier = step.after.multiplier !== step.before.multiplier
  const plain = changesMultiplier ? 'score-multiplier' : 'score-chips'
  if ('source' in step) return getSourceSound(step.source, deck) ?? plain
  if (step.type !== 'card' || step.pass > 1) return plain
  // A Wild card adds nothing by itself, so it has no other step.
  const card = deck.find(({ id }) => id === step.cardId)
  return card && isAnySuit(card) ? 'effect-wild' : plain
}

interface GameSounds {
  batch: EventBatch
  deck: Card[]
  phase: StagePhase
  hasOpponent: boolean
  /** Undefined when nothing is being scored. */
  stage: ScoringStage | undefined
  step: ScoringStep | undefined
  hasReachedTarget: boolean
  evolution: EvolutionPhase | undefined
  /** With reduced motion, a play has no steps, so its result sounds at once. */
  isInstant: boolean
}

/** Plays the sounds and the music of a run. The cards on their way have their own sounds. */
export function useGameSounds({
  batch,
  deck,
  phase,
  hasOpponent,
  stage,
  step,
  hasReachedTarget,
  evolution,
  isInstant,
}: GameSounds) {
  const find = <Type extends GameEvent['type']>(type: Type) =>
    batch?.events.find((event): event is EventOf<Type> => event.type === type)

  const played = find('HAND_PLAYED')
  const steps = played?.result.steps ?? []
  useEffect(() => {
    if (!step || !played) return
    const index = steps.indexOf(step)
    if (index === 0) {
      // The circle of the hand answers when the cards are on the table.
      playSound(`tier-${played.result.handType}`, { delay: LAUNCH_DELAY + FLIGHT_DURATION * 0.8 })
      return
    }
    const id = getStepSound(step, deck)
    if (id !== 'score-chips' && id !== 'score-multiplier') {
      // The sounds of evolutions are made for the moment in which a card changes.
      playSound(id, { volume: id.startsWith('evolve-') ? 0.5 : 1 })
      return
    }
    const count = steps.slice(1, index).filter((other) => getStepSound(other, deck) === id).length
    playSound(id, { pitch: RISING_PITCHES[Math.min(count, RISING_PITCHES.length - 1)] })
    // Only a new step has a sound.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])

  useEffect(() => {
    if (stage !== 'landed') return
    playSound('score-total')
    if (hasReachedTarget) playSound('score-target', { delay: TARGET_DELAY })
    // Only the start of the stage has a sound.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage])

  // What happened after the score also waits for it.
  const isCounting = stage === 'counting' || stage === 'delivering'
  const heardId = useRef(batch?.id)
  useEffect(() => {
    if (!batch || isCounting || heardId.current === batch.id) return
    heardId.current = batch.id
    const delay = stage === 'landed' ? RESULT_DELAY : 0

    if (played && isInstant) {
      playSound(`tier-${played.result.handType}`)
      playSound('score-total')
    }
    for (const { type } of batch.events) {
      const id = eventSounds[type]
      if (id) playSound(id)
    }
    if (find('REWARD_CHOSEN')?.reward) playSound('reward-choose')
    if (find('OPPONENT_REVEALED')?.card.isRaise) playSound('opponent-raise', { delay })
    const hasEarned = batch.events.some(
      (event) => event.type === 'EFFECT_TRIGGERED' && event.outcome.type === 'addMoney',
    )
    if (hasEarned) playSound('coins')

    let resultLength = 0
    if (find('RUN_LOST')) {
      playSound('run-lost', { delay })
      resultLength = 2
    } else if (find('RUN_WON')) {
      playSound('run-won', { delay })
      resultLength = 2.9
    } else if (find('ROUND_WON')) {
      playSound('round-won', { delay })
      resultLength = 1.4
    }
    const hasCompleted =
      batch.completedQuests.length +
        batch.completedChapters.length +
        batch.completedClassChapters.length >
      0
    if (hasCompleted) playSound('quest-complete', { delay: delay + resultLength })
    // Only a new batch has a sound, when its score has arrived.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [batch, isCounting])

  const sacrifice = find('HAND_SACRIFICED')
  const evolvedSound = sacrifice && (`evolve-${getEvolution(sacrifice.evolutionId).id}` as const)
  const shownSacrificeId = useRef(batch?.id)
  useEffect(() => {
    if (evolution === 'glowing') playSound('evolve-cast')
    if (evolution === 'changed' && evolvedSound) playSound(evolvedSound)
    const isNew = batch?.id !== shownSacrificeId.current
    shownSacrificeId.current = batch?.id
    if (isInstant && isNew && evolvedSound) playSound(evolvedSound)
    // Only a new phase has a sound, or the sacrifice itself when it has no phases.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [evolution, batch?.id])

  const seenPhase = useRef(phase)
  useEffect(() => {
    if (phase === 'shop' && seenPhase.current !== 'shop') playSound('shop-open')
    seenPhase.current = phase
  }, [phase])

  // A finished run is quiet, so its result can be heard.
  const isRunOver = phase === 'runWon' || phase === 'runLost'
  const track = isRunOver ? null : phase === 'shop' ? 'shop' : hasOpponent ? 'opponent' : 'table'
  useEffect(() => playMusic(track), [track])
}
