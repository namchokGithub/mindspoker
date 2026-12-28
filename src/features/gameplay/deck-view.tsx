import { Hand, Layers } from 'lucide-react'
import { useRef, useState, type CSSProperties, type ReactNode } from 'react'

import { CardFace } from '@/components/cards/card-face'
import {
  getCardEffectDescription,
  getCardEffectName,
  getCardName,
} from '@/components/cards/card-name'
import { getSealId, Seal, SEALS, type SealId } from '@/components/cards/card-seals'
import { SuitMark } from '@/components/cards/suit-mark'
import { CompendiumScroll } from '@/components/compendium/compendium-dialog'
import { Button } from '@/components/ui/button'
import type { Card, GameState } from '@/engine'
import { groupDeck } from '@/features/gameplay/sort-cards'
import { useSlideTransition } from '@/features/gameplay/use-slide-transition'
import { useMessages } from '@/i18n/use-messages'
import { useDragScroll } from '@/lib/use-drag-scroll'
import { cn } from '@/lib/utils'

type DeckFilter = 'all' | 'left' | SealId

const sealIds = Object.keys(SEALS) as SealId[]

/** Shows which cards are left, but never the order they will be drawn in. */
export function DeckView({ game: { deck, drawPile, config } }: { game: GameState }) {
  const t = useMessages()
  const dragScroll = useDragScroll<HTMLDivElement>()
  const cardsRef = useRef<HTMLDivElement>(null)
  const [filter, setFilter] = useState<DeckFilter>('all')
  const [chosenId, setChosenId] = useState<string>()
  const prepareSlide = useSlideTransition(cardsRef, filter)
  const changeFilter = (next: DeckFilter) => {
    prepareSlide()
    setFilter(next)
  }

  const isLeft = (card: Card) => drawPile.includes(card.id)
  const isShown = (card: Card) =>
    filter === 'all' || (filter === 'left' ? isLeft(card) : getSealId(card) === filter)

  const suits = groupDeck(deck)
  const shownCards = deck.filter(isShown)
  const chosen = shownCards.find(({ id }) => id === chosenId)
  const kinds = sealIds.flatMap((id) => {
    const cards = deck.filter((card) => getSealId(card) === id)
    return cards.length > 0 ? [{ id, name: getCardEffectName(cards[0], t), cards }] : []
  })
  const summary = [
    { label: t.deck.total, value: deck.length },
    { label: t.deck.left, value: drawPile.length },
    { label: t.deck.drawn, value: deck.length - drawPile.length },
    { label: t.deck.special, value: deck.filter(({ enhancementId }) => enhancementId).length },
    { label: t.deck.evolved, value: deck.filter(({ evolutionId }) => evolutionId).length },
  ]

  return (
    // On a phone held sideways, the summary and the details are beside the cards.
    <div className="flex min-h-0 flex-1 flex-col phone-landscape:grid phone-landscape:grid-cols-[minmax(0,1fr)_17rem] phone-landscape:grid-rows-[auto_minmax(0,1fr)]">
      <dl className="grid shrink-0 grid-cols-5 divide-x divide-gold/25 px-2 pt-2 pb-1 text-center phone-landscape:col-start-2 phone-landscape:pt-0.5 phone-landscape:pb-0">
        {summary.map(({ label, value }) => (
          <div key={label} className="flex flex-col-reverse justify-end px-0.5">
            <dt className="text-xs leading-tight text-muted-foreground phone-landscape:text-[0.6875rem]">
              {label}
            </dt>
            <dd className="font-score text-2xl leading-tight font-bold tabular-nums sm:text-3xl phone-landscape:text-lg">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <div
        role="group"
        aria-label={t.deck.filter}
        {...dragScroll}
        className="flex shrink-0 gap-1.5 overflow-x-auto mask-[linear-gradient(to_right,transparent,black_0.75rem_calc(100%-0.75rem),transparent)] px-3 py-1 select-none sm:justify-center-safe wide:flex-wrap wide:overflow-visible wide:mask-none phone-landscape:col-start-1 phone-landscape:row-start-1"
      >
        <FilterButton isActive={filter === 'all'} onClick={() => changeFilter('all')}>
          {t.deck.all}
        </FilterButton>
        <FilterButton isActive={filter === 'left'} onClick={() => changeFilter('left')}>
          {t.deck.left}
        </FilterButton>
        {kinds.map(({ id, name, cards }) => (
          <FilterButton key={id} isActive={filter === id} onClick={() => changeFilter(id)}>
            <SealIcon id={id} className="size-6" />
            {name}
            <span className="font-score font-bold tabular-nums">{cards.length}</span>
          </FilterButton>
        ))}
      </div>
      <p role="status" className="sr-only">
        {t.deck.shown(shownCards.length)}
      </p>
      <CompendiumScroll
        ref={cardsRef}
        label={t.deck.title}
        className="flex flex-col gap-4 py-2 wide:gap-3 phone-landscape:gap-2"
      >
        {shownCards.length === 0 && (
          <p className="py-6 text-center text-muted-foreground">{t.deck.noneLeft}</p>
        )}
        {suits.map(({ group, cards }) => {
          const shown = cards.filter(isShown)
          if (shown.length === 0) return null
          return (
            <section
              key={group}
              aria-labelledby={`deck-${group}`}
              // Suits out of view are not drawn, so the window opens faster. The padding is for the rings.
              className="-m-1.5 flex flex-col gap-1.5 p-1.5 [contain-intrinsic-size:auto_10rem] [content-visibility:auto] wide:grid wide:grid-cols-[7.5rem_minmax(0,1fr)] wide:items-center wide:gap-3"
            >
              <h3
                id={`deck-${group}`}
                data-slide-id={group}
                className="flex flex-wrap items-center gap-x-2 leading-tight font-semibold"
              >
                {group !== 'wild' && (
                  <svg aria-hidden viewBox="0 0 24 24" className="size-4 text-gold">
                    <SuitMark suit={group} x={12} y={12} size={24} />
                  </svg>
                )}
                <span className="capitalize">
                  {group === 'wild' ? t.enhancementNames.wild : t.suits[group]}
                </span>
                <span className="text-xs font-normal text-muted-foreground tabular-nums wide:w-full">
                  {t.deck.leftOf(cards.filter(isLeft).length, cards.length)}
                </span>
              </h3>
              <ul
                className="suit-row"
                style={
                  {
                    '--suit-size': Math.max(...suits.map(({ cards }) => cards.length)),
                  } as CSSProperties
                }
              >
                {shown.map((card) => (
                  <li key={card.id} data-slide-id={card.id}>
                    <button
                      type="button"
                      aria-label={t.deck.card(getCardName(card, t), isLeft(card))}
                      aria-pressed={card === chosen}
                      onClick={() => setChosenId(card === chosen ? undefined : card.id)}
                      className={cn(
                        'block w-full cursor-pointer rounded-card outline-offset-2 outline-ring focus-visible:outline-3',
                        card === chosen && 'ring-3 ring-gold',
                      )}
                    >
                      <CardFace card={card} className={cn(!isLeft(card) && 'opacity-45')} />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </CompendiumScroll>
      <section
        aria-label={t.deck.details}
        aria-live="polite"
        className="mx-2 mb-2 flex h-34 shrink-0 items-center gap-3 rounded-lg panel border-gold/40 px-3 phone-landscape:col-start-2 phone-landscape:row-start-2 phone-landscape:mt-2 phone-landscape:ml-0 phone-landscape:h-auto"
      >
        {chosen ? (
          <CardDetails
            card={chosen}
            chips={config.rankChips[chosen.rank]}
            isLeft={isLeft(chosen)}
          />
        ) : (
          <p className="flex-1 text-center text-balance text-muted-foreground">{t.deck.hint}</p>
        )}
      </section>
    </div>
  )
}

interface FilterButtonProps {
  isActive: boolean
  onClick: () => void
  children: ReactNode
}

function FilterButton({ isActive, onClick, children }: FilterButtonProps) {
  return (
    <Button
      variant="outline"
      aria-pressed={isActive}
      className="h-11 min-w-11 shrink-0 gap-1.5 px-3 focus-visible:ring-inset aria-pressed:border-gold aria-pressed:bg-accent aria-pressed:text-gold"
      onClick={onClick}
    >
      {children}
    </Button>
  )
}

function SealIcon({ id, className }: { id: SealId; className: string }) {
  return (
    <svg aria-hidden viewBox="-54 -54 108 108" className={cn('shrink-0', className)}>
      <Seal id={id} />
    </svg>
  )
}

interface CardDetailsProps {
  card: Card
  /** What the rank adds to the score. */
  chips: number
  isLeft: boolean
}

function CardDetails({ card, chips, isLeft }: CardDetailsProps) {
  const t = useMessages()
  const sealId = getSealId(card)
  const StateIcon = isLeft ? Layers : Hand

  return (
    <>
      <span className="w-19 shrink-0">
        <CardFace card={card} />
      </span>
      <div className="flex min-w-0 flex-col gap-1 leading-snug">
        <h3 className="font-sans font-semibold sm:text-base sm:leading-snug">
          {getCardName(card, t)}
        </h3>
        <p className="flex flex-wrap items-center gap-x-3 text-xs">
          <span className="font-semibold text-chips">{t.effects.addChips(chips)}</span>
          <span className="flex items-center gap-1 text-muted-foreground">
            <StateIcon aria-hidden className="size-3.5" />
            {isLeft ? t.deck.left : t.deck.drawn}
          </span>
        </p>
        {sealId && (
          <p className="flex items-center gap-2 text-[0.8125rem] leading-snug sm:text-sm sm:leading-snug">
            <SealIcon id={sealId} className="size-7" />
            {getCardEffectDescription(card, t)}
          </p>
        )}
      </div>
    </>
  )
}
