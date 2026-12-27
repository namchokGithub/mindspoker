import { Flame } from 'lucide-react'
import { useState } from 'react'

import { CardFace, evolutionIcons } from '@/components/cards/card-face'
import { getCardName } from '@/components/cards/card-name'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { getOpponent } from '@/content/opponents'
import { evolutions, type EvolutionId } from '@/content/evolutions'
import {
  previewHand,
  previewSacrifice,
  type ActionError,
  type GameState,
  type SacrificePreview,
} from '@/engine'
import type { Messages } from '@/i18n/en'
import { useMessages } from '@/i18n/use-messages'
import { formatNumber } from '@/lib/format-number'
import { cn } from '@/lib/utils'

/** Short enough to fit inside the button. */
function getStatus(
  preview: SacrificePreview | ActionError,
  { sacrificesRemaining }: GameState,
  t: Messages,
): string {
  if (typeof preview === 'object') return t.sacrifice.evolves(preview.evolveCount)
  switch (preview) {
    case 'NO_SACRIFICES_REMAINING':
      return t.sacrifice.used
    case 'LAST_PLAY':
      return t.sacrifice.lastPlay
    case 'HAND_CANNOT_EVOLVE':
      return t.sacrifice.cannotEvolve
    default:
      return t.sacrifice.left(sacrificesRemaining)
  }
}

interface SacrificeDialogProps {
  game: GameState
  cardIds: string[]
  onSacrifice: (evolvedCardIds: string[], evolutionId: EvolutionId) => void
  /** Moves the focus after a sacrifice, because the button that opened the dialog is disabled. */
  onDone: () => void
  className?: string
}

/** The button always shows the status, so the reason is visible when it is disabled. */
export function SacrificeDialog({
  game,
  cardIds,
  onSacrifice,
  onDone,
  className,
}: SacrificeDialogProps) {
  const t = useMessages()
  const preview = previewSacrifice(game, cardIds)
  const isAllowed = typeof preview === 'object'

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="secondary"
          disabled={!isAllowed}
          className={cn('h-11 flex-col gap-0 px-1 leading-tight', className)}
        >
          <span>{t.sacrifice.button}</span>
          <span className="text-xs font-normal">{getStatus(preview, game, t)}</span>
        </Button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] grid-rows-[auto_minmax(0,1fr)_auto] sm:max-w-lg"
        onCloseAutoFocus={(event) => {
          if (isAllowed) return
          event.preventDefault()
          onDone()
        }}
      >
        {isAllowed && (
          <SacrificeForm
            game={game}
            cardIds={cardIds}
            preview={preview}
            onSacrifice={onSacrifice}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

interface SacrificeFormProps extends Pick<
  SacrificeDialogProps,
  'game' | 'cardIds' | 'onSacrifice'
> {
  preview: SacrificePreview
}

/** Mounted only while the dialog is open, so every sacrifice starts with an empty choice. */
function SacrificeForm({ game, cardIds, preview, onSacrifice }: SacrificeFormProps) {
  const t = useMessages()
  const { handType, eligibleCardIds, evolveCount } = preview
  const hasCardChoice = eligibleCardIds.length > evolveCount
  const [evolvedIds, setEvolvedIds] = useState(hasCardChoice ? [] : eligibleCardIds)
  const [evolutionId, setEvolutionId] = useState<EvolutionId | null>(null)

  // A challenge can leave out evolutions that have no use in it.
  const availableEvolutions = evolutions.filter(({ id }) =>
    game.config.evolutionDefinitions.some((definition) => definition.id === id),
  )
  const missingCount = evolveCount - evolvedIds.length
  const lostScore = previewHand(game, cardIds)?.finalScore ?? 0

  // Selecting one more card than allowed replaces the oldest choice.
  const toggle = (id: string) =>
    setEvolvedIds(
      evolvedIds.includes(id)
        ? evolvedIds.filter((evolvedId) => evolvedId !== id)
        : [...evolvedIds, id].slice(-evolveCount),
    )

  return (
    <>
      <div className="flex flex-col gap-1">
        <DialogTitle className="text-lg">{t.sacrifice.title(t.handNames[handType])}</DialogTitle>
        <DialogDescription>{t.sacrifice.description}</DialogDescription>
        <p className="font-semibold text-primary tabular-nums">
          {t.sacrifice.cost(
            formatNumber(lostScore),
            formatNumber(game.targetScore - game.score),
            game.playsRemaining - 1,
          )}
        </p>
        {game.opponent && game.opponent.hiddenCards.length > 0 && (
          <p className="text-sm">
            {t.opponent.afterSacrifice(t.opponentNames[getOpponent(game.opponent.definitionId).id])}
          </p>
        )}
      </div>

      <div className="-m-1 flex flex-col gap-4 overflow-y-auto p-1">
        <section aria-labelledby="sacrifice-cards" className="flex flex-col gap-2">
          <h3 id="sacrifice-cards" className="font-semibold">
            {hasCardChoice
              ? t.sacrifice.chooseCards(evolveCount)
              : t.sacrifice.evolvingCards(evolveCount)}
          </h3>
          <ul className="flex flex-wrap gap-2">
            {eligibleCardIds.map((cardId) => {
              const card = game.deck.find(({ id }) => id === cardId)!
              const isSelected = evolvedIds.includes(cardId)
              const face = (
                <CardFace
                  // Shows the card as it will look after the sacrifice.
                  card={isSelected && evolutionId ? { ...card, evolutionId } : card}
                  className={cn(isSelected && 'ring-3 ring-primary')}
                />
              )
              return (
                <li
                  key={cardId}
                  aria-label={hasCardChoice ? undefined : getCardName(card, t)}
                  className="w-12 sm:w-16"
                >
                  {hasCardChoice ? (
                    <button
                      type="button"
                      aria-label={getCardName(card, t)}
                      aria-pressed={isSelected}
                      onClick={() => toggle(cardId)}
                      className="block w-full cursor-pointer rounded-lg transition-transform outline-none focus-visible:ring-4 focus-visible:ring-ring active:scale-[0.97] motion-reduce:transition-none"
                    >
                      {face}
                    </button>
                  ) : (
                    face
                  )}
                </li>
              )
            })}
          </ul>
        </section>

        <section aria-labelledby="sacrifice-evolution" className="flex flex-col gap-2">
          <h3 id="sacrifice-evolution" className="font-semibold">
            {t.sacrifice.chooseEvolution}
          </h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {availableEvolutions.map(({ id }) => {
              const Icon = evolutionIcons[id]
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={id === evolutionId}
                  onClick={() => setEvolutionId(id)}
                  className={cn(
                    'flex min-h-11 cursor-pointer flex-col rounded-lg border bg-card px-3 py-2 text-left transition-colors outline-none hover:border-primary/60 hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring active:scale-[0.98] motion-reduce:transition-none',
                    id === evolutionId && 'border-primary ring-2 ring-primary',
                  )}
                >
                  <span className="flex items-center gap-1.5 font-medium">
                    <Icon aria-hidden className="size-4 shrink-0 text-primary" />
                    {t.evolutionNames[id]}
                  </span>
                  <span className="text-muted-foreground">{t.evolutionDescriptions[id]}</span>
                </button>
              )
            })}
          </div>
        </section>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {/* Closing here as well keeps a double tap from reaching the engine twice. */}
        <DialogClose asChild>
          <Button
            className="h-11"
            disabled={missingCount > 0 || !evolutionId}
            onClick={() => evolutionId && onSacrifice(evolvedIds, evolutionId)}
          >
            <Flame aria-hidden />
            {t.sacrifice.confirm}
          </Button>
        </DialogClose>
        <DialogClose asChild>
          <Button variant="outline" className="h-11">
            {t.sacrifice.cancel}
          </Button>
        </DialogClose>
      </div>
    </>
  )
}
