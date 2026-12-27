import { useEffect, useState } from 'react'

import { playSound } from '@/audio/play-sound'
import type { TableBurst } from '@/components/scene/table-effects-layer'
import type { GameEvent } from '@/engine'

const MAX_STEP_MS = 320
const MAX_TOTAL_MS = 2600

interface EventBatch {
  id: number
  events: GameEvent[]
}

/**
 * Presents the scoring steps of the latest play one at a time.
 * It only controls what is shown. The game state is already final.
 */
export function useScoreSequence(batch: EventBatch | null, isInstant: boolean) {
  // A batch that already exists when the page opens has been seen before, so it stays at Infinity.
  const [progress, setProgress] = useState({ batchId: batch?.id, index: Infinity })

  const played = batch?.events.find((event) => event.type === 'HAND_PLAYED') ?? null
  const stepCount = played?.result.steps.length ?? 0
  const index = progress.batchId === batch?.id ? progress.index : 0
  const step = isInstant ? undefined : played?.result.steps[index]
  const batchId = batch?.id

  useEffect(() => {
    if (!step) return
    const changesMultiplier = step.after.multiplier !== step.before.multiplier && index > 0
    playSound(changesMultiplier ? 'multiplier' : 'chips', 1 + Math.min(index, 12) * 0.05)
    const timer = setTimeout(
      () => setProgress({ batchId, index: index + 1 }),
      // The first step also gives the cards time to land on the table.
      index === 0 ? MAX_STEP_MS : Math.min(MAX_STEP_MS, MAX_TOTAL_MS / stepCount),
    )
    return () => clearTimeout(timer)
  }, [batchId, index, step, stepCount])

  // The last burst is for the final score, also when the steps are skipped.
  const burst: TableBurst | null =
    !played || index === Infinity
      ? null
      : step
        ? { id: `${batchId}-${index}`, size: 'small', isFirst: index === 0 }
        : { id: `${batchId}-final`, size: 'large', isFirst: false }

  return {
    played,
    /** Undefined when the sequence has finished. */
    step,
    burst,
    skip: () => {
      if (step) setProgress({ batchId, index: stepCount })
    },
  }
}
