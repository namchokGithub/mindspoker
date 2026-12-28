import { useEffect, useState } from 'react'

import { playSound } from '@/audio/play-sound'
import type { GameEvent } from '@/engine'

/** How many face-down cards the player chooses from. The table has a slot for each. */
const OPTION_COUNT = 5

/** How long the last chosen card stays on the table, in milliseconds. Includes its turn. */
const HOLD_MS = 800

/** The choice of new cards after a discard. */
export interface DrawChoice {
  /** One for each card on the table: the id of the card when it is face up. */
  options: (string | null)[]
  /** How many cards the player can still choose. */
  remaining: number
}

interface EventBatch {
  id: number
  events: GameEvent[]
}

/** The new cards of a discard, in the order in which they are drawn. */
function getDrawnIds({ events }: EventBatch): string[] {
  if (!events.some(({ type }) => type === 'CARDS_DISCARDED')) return []
  const ids = events.flatMap((event) => (event.type === 'CARDS_DRAWN' ? event.cardIds : []))
  return ids.length > OPTION_COUNT ? [] : ids
}

/**
 * Lets the player choose the new cards after a discard. The deck is already shuffled and the game
 * state is already final, so the first chosen card is always the first drawn one. A choice only
 * decides which place on the table shows it.
 */
export function useDrawChoice(
  batch: EventBatch | null,
  drawPileCount: number,
  /** Called right before the cards leave the table. */
  onLeave: (drawnIds: string[]) => void,
) {
  // A batch that already exists when the page opens has been seen before.
  const [doneId, setDoneId] = useState(batch?.id)
  const [chosen, setChosen] = useState<{ batchId?: number; slots: number[] }>({ slots: [] })

  const drawnIds = batch && batch.id !== doneId ? getDrawnIds(batch) : []
  const slots = chosen.batchId === batch?.id ? chosen.slots : []
  const remaining = drawnIds.length - slots.length
  const optionCount = Math.min(OPTION_COUNT, drawnIds.length + drawPileCount)
  const isChoosing = drawnIds.length > 0

  const finish = () => {
    if (!isChoosing) return
    onLeave(drawnIds)
    setDoneId(batch?.id)
  }

  const isComplete = isChoosing && remaining === 0
  useEffect(() => {
    if (!isComplete) return
    const timer = setTimeout(finish, HOLD_MS)
    return () => clearTimeout(timer)
    // The other values stay the same until the choice is over.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isComplete, batch?.id])

  const choose = (newSlots: number[]) => {
    if (!isChoosing || remaining === 0) return
    playSound('card-flip')
    // Rapid taps can arrive before a render.
    setChosen((before) => {
      const taken = before.batchId === batch?.id ? before.slots : []
      const added = newSlots.filter((slot) => !taken.includes(slot))
      return { batchId: batch?.id, slots: [...taken, ...added].slice(0, drawnIds.length) }
    })
  }

  const choice: DrawChoice | null = isChoosing
    ? {
        options: Array.from(
          { length: optionCount },
          (_, slot) => drawnIds[slots.indexOf(slot)] ?? null,
        ),
        remaining,
      }
    : null

  return {
    choice,
    /** The new cards, which are not in the hand yet. */
    drawnIds,
    choose: (slot: number) => choose([slot]),
    /** Chooses the first cards that are still face down. */
    chooseRest: () => choose(Array.from({ length: optionCount }, (_, slot) => slot)),
    /** Ends the choice at once. All new cards go to the hand. */
    finish,
  }
}
