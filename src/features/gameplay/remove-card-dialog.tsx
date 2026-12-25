import { Trash2 } from 'lucide-react'
import { useState, type RefObject } from 'react'

import { CardFace } from '@/components/cards/card-face'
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
import { applyAction, type GameAction, type GameState, type Shop } from '@/engine'
import { groupDeck } from '@/features/gameplay/sort-cards'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'

interface RemoveCardDialogProps {
  game: GameState
  shop: Shop
  onAction: (action: GameAction) => void
  /** Takes the focus after closing when no other card can be removed. */
  fallbackFocusRef: RefObject<HTMLElement | null>
}

/** Selecting and confirming are separate, because a removed card cannot come back. */
export function RemoveCardDialog({
  game,
  shop,
  onAction,
  fallbackFocusRef,
}: RemoveCardDialogProps) {
  const t = useMessages()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const { minDeckSize } = game.config.shop
  const price = shop.removalPrice

  // The engine decides whether a card can be removed. The answer is the same for every card.
  const check = applyAction(game, { type: 'removeCard', cardId: game.deck[0].id })
  const problem = check.ok
    ? null
    : check.error === 'DECK_TOO_SMALL'
      ? t.removeCard.deckTooSmall(minDeckSize)
      : t.shop.needMoney(price - game.money)
  const selected = game.deck.find(({ id }) => id === selectedId)

  const remove = () => {
    if (!selected) return
    onAction({ type: 'removeCard', cardId: selected.id })
    // The button is disabled again, so a double tap removes one card only.
    setSelectedId(null)
  }

  return (
    <Dialog onOpenChange={() => setSelectedId(null)}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="h-auto min-h-11 max-w-full shrink px-6 whitespace-normal"
          disabled={problem !== null}
        >
          <Trash2 />
          {problem
            ? t.shop.withReason(t.removeCard.open(price), problem)
            : t.removeCard.open(price)}
        </Button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] grid-rows-[auto_minmax(0,1fr)_auto] sm:max-w-lg"
        onCloseAutoFocus={(event) => {
          if (!problem) return
          event.preventDefault()
          fallbackFocusRef.current?.focus()
        }}
      >
        <div className="flex flex-col gap-1">
          <DialogTitle className="text-lg">{t.removeCard.title}</DialogTitle>
          <DialogDescription>
            {t.removeCard.description(game.deck.length, minDeckSize)}
          </DialogDescription>
          <p aria-live="polite" className="font-semibold text-primary tabular-nums">
            {t.game.money}: ${game.money}
          </p>
        </div>
        <div className="-m-1 flex flex-col gap-4 overflow-y-auto p-1">
          {groupDeck(game.deck).map(({ group, cards }) => (
            <section
              key={group}
              aria-labelledby={`remove-${group}`}
              className="flex flex-col gap-2"
            >
              <h3 id={`remove-${group}`} className="font-semibold capitalize">
                {group === 'wild' ? t.enhancementNames.wild : t.suits[group]}
              </h3>
              <ul className="flex flex-wrap gap-2">
                {cards.map((card) => (
                  <li key={card.id}>
                    <button
                      type="button"
                      aria-label={getCardName(card, t)}
                      aria-pressed={card.id === selectedId}
                      disabled={problem !== null}
                      onClick={() => setSelectedId(card.id === selectedId ? null : card.id)}
                      className="block w-11 cursor-pointer rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <CardFace
                        card={card}
                        className={cn(card.id === selectedId && 'ring-3 ring-primary')}
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <Button className="h-11" disabled={!selected} onClick={remove}>
            {selected
              ? t.removeCard.confirm(getCardName(selected, t), price)
              : (problem ?? t.removeCard.selectCard)}
          </Button>
          <DialogClose asChild>
            <Button variant="outline" className="h-11">
              {t.close}
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  )
}
