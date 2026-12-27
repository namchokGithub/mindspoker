import type { RefObject } from 'react'

import { applyAction, type GameState } from '@/engine'
import { getErrorMessage } from '@/features/gameplay/labels'
import { useMessages } from '@/i18n/use-messages'

interface SelectionHintProps {
  game: GameState
  selectedIds: string[]
  /** Takes the focus when the button that had it is gone or disabled. */
  hintRef: RefObject<HTMLParagraphElement | null>
}

/** How many cards are selected, and why they cannot be played or discarded. */
export function SelectionHint({ game, selectedIds, hintRef }: SelectionHintProps) {
  const t = useMessages()
  const { config, status } = game
  const errors = (['playHand', 'discardHand'] as const).flatMap((type) => {
    const result = applyAction(game, { type, cardIds: selectedIds })
    return result.ok ? [] : [result.error]
  })

  return (
    <p
      ref={hintRef}
      tabIndex={-1}
      aria-live="polite"
      className="self-center text-center text-xs leading-tight text-balance text-muted-foreground outline-none min-[24rem]:text-sm min-[24rem]:leading-tight phone-landscape:order-first phone-landscape:col-span-2 phone-landscape:text-xs"
    >
      {status === 'playing' && (
        // The scene behind the text is bright in places.
        <span className="inline-block rounded-lg bg-background/60 px-2 py-px">
          {t.game.selectedCount(selectedIds.length, selectedIds.length === config.maxSelectedCards)}{' '}
          {errors.length > 0 && (
            <span id="action-hint">{getErrorMessage(errors[0], config, t)}</span>
          )}
        </span>
      )}
    </p>
  )
}
