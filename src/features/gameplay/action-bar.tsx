import { ArrowDown10, Eraser, Spade } from 'lucide-react'
import type { RefObject } from 'react'

import { Button } from '@/components/ui/button'
import type { EvolutionId } from '@/content/evolutions'
import { applyAction, type GameState } from '@/engine'
import { getErrorMessage } from '@/features/gameplay/labels'
import { SacrificeDialog } from '@/features/gameplay/sacrifice-dialog'
import type { SortKey } from '@/features/gameplay/sort-cards'
import { useMessages } from '@/i18n/use-messages'

interface ActionBarProps {
  game: GameState
  selectedIds: string[]
  sortKey: SortKey
  /** Takes the focus when the button that had it is gone or disabled. */
  hintRef: RefObject<HTMLParagraphElement | null>
  onSort: (sortKey: SortKey) => void
  onClear: () => void
  onSubmit: (type: 'playHand' | 'discardHand') => void
  onSacrifice: (evolvedCardIds: string[], evolutionId: EvolutionId) => void
}

// Only icons on narrow screens.
const toolClass = 'h-11 min-w-11 px-2 phone-landscape:min-w-0'
const toolLabelClass = 'sr-only wide:not-sr-only'

/** The actions keep their places in every state. Outside a round, they are disabled. */
export function ActionBar({
  game,
  selectedIds,
  sortKey,
  hintRef,
  onSort,
  onClear,
  onSubmit,
  onSacrifice,
}: ActionBarProps) {
  const t = useMessages()
  const { config, status } = game
  const isPlaying = status === 'playing'

  // The engine decides whether an action is allowed, so the rules stay in one place.
  const getError = (type: 'playHand' | 'discardHand') => {
    const result = applyAction(game, { type, cardIds: selectedIds })
    return result.ok ? null : result.error
  }
  const playError = getError('playHand')
  const discardError = getError('discardHand')
  const error = playError ?? discardError
  const nextSortKey = sortKey === 'rank' ? 'suit' : 'rank'
  const SortIcon = nextSortKey === 'suit' ? Spade : ArrowDown10

  return (
    <div className="grid h-full grid-cols-[auto_minmax(0,1fr)_auto] grid-rows-[2.75rem_2.75rem] gap-(--stage-gap) wide:grid-cols-[9rem_9rem_minmax(0,1fr)_18.625rem] wide:grid-rows-[2.75rem] phone-landscape:grid-cols-2 phone-landscape:grid-rows-[minmax(0,1fr)_auto_2.75rem]">
      <Button
        variant="outline"
        className={toolClass}
        disabled={!isPlaying}
        onClick={() => onSort(nextSortKey)}
      >
        <SortIcon aria-hidden />
        <span className={toolLabelClass}>
          {nextSortKey === 'suit' ? t.game.sortBySuit : t.game.sortByRank}
        </span>
      </Button>
      <p
        ref={hintRef}
        tabIndex={-1}
        aria-live="polite"
        className="self-center text-center text-xs leading-tight text-balance text-muted-foreground outline-none min-[24rem]:text-sm min-[24rem]:leading-tight wide:order-last phone-landscape:order-first phone-landscape:col-span-2 phone-landscape:text-xs"
      >
        {isPlaying && (
          <>
            {t.game.selectedCount(
              selectedIds.length,
              selectedIds.length === config.maxSelectedCards,
            )}{' '}
            {error && <span id="action-hint">{getErrorMessage(error, config, t)}</span>}
          </>
        )}
      </p>
      <Button
        variant="outline"
        className={toolClass}
        disabled={selectedIds.length === 0}
        onClick={onClear}
      >
        <Eraser aria-hidden />
        <span className={toolLabelClass}>{t.game.clear}</span>
      </Button>
      <div className="col-span-3 mx-auto grid w-full max-w-xl grid-cols-3 gap-(--stage-gap) wide:col-span-1 phone-landscape:-order-1 phone-landscape:col-span-2 phone-landscape:grid-cols-1">
        <Button
          className="h-11 px-1"
          disabled={playError !== null}
          aria-describedby={playError ? 'action-hint' : undefined}
          onClick={() => onSubmit('playHand')}
        >
          {t.game.playHand}
        </Button>
        <Button
          variant="secondary"
          className="h-11 px-1"
          disabled={discardError !== null}
          aria-describedby={discardError ? 'action-hint' : undefined}
          onClick={() => onSubmit('discardHand')}
        >
          {t.game.discard}
        </Button>
        <SacrificeDialog
          game={game}
          cardIds={selectedIds}
          onSacrifice={onSacrifice}
          onDone={() => hintRef.current?.focus()}
        />
      </div>
    </div>
  )
}
