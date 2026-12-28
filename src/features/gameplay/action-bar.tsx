import { ArrowDown10, Eraser, Spade } from 'lucide-react'
import type { ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import type { EvolutionId } from '@/content/evolutions'
import { applyAction, type GameState } from '@/engine'
import { PlayButton } from '@/features/gameplay/play-button'
import { SacrificeDialog } from '@/features/gameplay/sacrifice-dialog'
import type { SortKey } from '@/features/gameplay/sort-cards'
import { useMessages } from '@/i18n/use-messages'

interface ActionBarProps {
  game: GameState
  selectedIds: string[]
  sortKey: SortKey
  /** Missing in the wide layout, which shows it below the table. */
  hint: ReactNode
  onSort: (sortKey: SortKey) => void
  onClear: () => void
  onSubmit: (type: 'playHand' | 'discardHand') => void
  onSacrifice: (evolvedCardIds: string[], evolutionId: EvolutionId) => void
  onSacrificeDone: () => void
}

// Quiet, because they only help with the hand. Only icons on narrow screens.
const toolClass =
  'h-11 min-w-11 self-center bg-background/60 px-2 text-muted-foreground phone-landscape:min-w-0'
const toolLabelClass = 'sr-only wide:not-sr-only'

/** The actions keep their places in every state. Outside a round, they are disabled. */
export function ActionBar({
  game,
  selectedIds,
  sortKey,
  hint,
  onSort,
  onClear,
  onSubmit,
  onSacrifice,
  onSacrificeDone,
}: ActionBarProps) {
  const t = useMessages()
  const isPlaying = game.status === 'playing'

  // The engine decides whether an action is allowed, so the rules stay in one place.
  const getError = (type: 'playHand' | 'discardHand') => {
    const result = applyAction(game, { type, cardIds: selectedIds })
    return result.ok ? null : result.error
  }
  const playError = getError('playHand')
  const discardError = getError('discardHand')
  const nextSortKey = sortKey === 'rank' ? 'suit' : 'rank'
  const SortIcon = nextSortKey === 'suit' ? Spade : ArrowDown10

  return (
    // In the wide layout, the main button is in the center, between two buttons on each side.
    <div className="grid h-full grid-cols-[auto_minmax(0,1fr)_auto] grid-rows-[2.75rem_3rem] gap-(--stage-gap) wide:mx-auto wide:max-w-4xl wide:grid-cols-[1fr_1fr_1.8fr_1fr_1fr] wide:grid-rows-[3.25rem] wide:items-center phone-landscape:grid-cols-2 phone-landscape:grid-rows-[minmax(0,1fr)_auto_2.75rem]">
      <Button
        variant="ghost"
        className={toolClass}
        disabled={!isPlaying}
        onClick={() => onSort(nextSortKey)}
      >
        <SortIcon aria-hidden />
        <span className={toolLabelClass}>
          {nextSortKey === 'suit' ? t.game.sortBySuit : t.game.sortByRank}
        </span>
      </Button>
      {hint}
      <Button
        variant="ghost"
        className={toolClass}
        disabled={selectedIds.length === 0}
        onClick={onClear}
      >
        <Eraser aria-hidden />
        <span className={toolLabelClass}>{t.game.clear}</span>
      </Button>
      <div className="col-span-3 mx-auto grid w-full max-w-xl grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)] items-center gap-(--stage-gap) wide:contents phone-landscape:-order-1 phone-landscape:col-span-2 phone-landscape:grid-cols-1">
        <PlayButton
          disabled={playError !== null}
          isComplete={selectedIds.length === game.config.maxSelectedCards}
          aria-describedby={playError ? 'action-hint' : undefined}
          onClick={() => onSubmit('playHand')}
        >
          {t.game.playHand}
        </PlayButton>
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
          onDone={onSacrificeDone}
        />
      </div>
    </div>
  )
}
