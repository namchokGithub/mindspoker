import { useEffect, useState } from 'react'

import { playSound } from '@/audio/play-sound'
import { FLIGHT_DURATION, LAUNCH_DELAY } from '@/components/cards/card-flight'
import { DELIVERY_ARRIVAL } from '@/components/scene/card-effects-layer'
import type { TableBurst } from '@/components/scene/table-effects-layer'
import type { GameEvent } from '@/engine'

const MAX_STEP_MS = 320
const MAX_TOTAL_MS = 2600

/** What happens after the steps, in this order. */
const endings = [
  // The final score flies to the total of the round.
  { stage: 'delivering', duration: DELIVERY_ARRIVAL * 1000 },
  // The new total is visible. An overlay would cover it, so it waits until this is over.
  { stage: 'landed', duration: 450 },
] as const

export type ScoringStage = 'counting' | (typeof endings)[number]['stage']

interface EventBatch {
  id: number
  events: GameEvent[]
}

/**
 * Presents the latest play: its scoring steps one at a time, and then its final score.
 * It only controls what is shown. The game state is already final.
 */
export function useScoreSequence(batch: EventBatch | null, isInstant: boolean) {
  // A batch that already exists when the page opens has been seen before, so it stays at Infinity.
  const [position, setPosition] = useState({ batchId: batch?.id, index: Infinity })

  const played = batch?.events.find((event) => event.type === 'HAND_PLAYED') ?? null
  const stepCount = played?.result.steps.length ?? 0
  const index = position.batchId === batch?.id ? position.index : 0
  const isShown = played !== null && !isInstant
  const step = isShown ? played.result.steps[index] : undefined
  const ending = isShown ? endings[index - stepCount] : undefined
  const stage: ScoringStage | undefined = step ? 'counting' : ending?.stage
  const batchId = batch?.id

  useEffect(() => {
    if (step) {
      const changesMultiplier = step.after.multiplier !== step.before.multiplier && index > 0
      playSound(changesMultiplier ? 'multiplier' : 'chips', 1 + Math.min(index, 12) * 0.05)
    } else if (ending?.stage === 'delivering') playSound('multiplier', 1.6)
  }, [index, step, ending])

  useEffect(() => {
    if (!step && !ending) return
    const stepDuration = Math.min(MAX_STEP_MS, MAX_TOTAL_MS / stepCount)
    const timer = setTimeout(
      () => setPosition({ batchId, index: index + 1 }),
      // The first step also gives the cards time to land on the table.
      ending?.duration ?? (index === 0 ? (LAUNCH_DELAY + FLIGHT_DURATION) * 1000 : stepDuration),
    )
    return () => clearTimeout(timer)
  }, [batchId, index, step, ending, stepCount])

  // The last burst is for the final score, also when the steps are skipped.
  const burst: TableBurst | null =
    !played || index === Infinity
      ? null
      : step
        ? { id: `${batchId}-${index}`, size: 'small', isFirst: index === 0 }
        : { id: `${batchId}-final`, size: 'large', isFirst: false }

  return {
    played,
    /** Undefined when all of it has been shown. */
    stage,
    /** Undefined when the steps are over. */
    step,
    /** How much of the steps has been shown, from 0 to 1. */
    progress: Math.min((index + 1) / Math.max(stepCount, 1), 1),
    burst,
    skip: () => {
      if (stage) setPosition({ batchId, index: stepCount + endings.length })
    },
  }
}
