import { ArrowLeft, ArrowRight, Gem } from 'lucide-react'
import { Popover } from 'radix-ui'
import { useLayoutEffect, useRef } from 'react'

import { Button } from '@/components/ui/button'
import { isRelicId } from '@/content/relics'
import type { ModifierInstance } from '@/engine'
import { getModifierDescription, getModifierName } from '@/features/gameplay/modifier-text'
import { useMessages } from '@/i18n/use-messages'
import { useDragScroll } from '@/lib/use-drag-scroll'
import { cn } from '@/lib/utils'

interface ModifierBarProps {
  modifiers: ModifierInstance[]
  canReorder: boolean
  /** The modifier that changes the score now. */
  activeId?: string
  /** Scrolls down instead of sideways, and shows the details beside the bar. */
  isVertical?: boolean
  onReorder: (modifierIds: string[]) => void
}

/** One line that never grows. The details float above the page, so they move nothing. */
export function ModifierBar({
  modifiers,
  canReorder,
  activeId,
  isVertical = false,
  onReorder,
}: ModifierBarProps) {
  const t = useMessages()
  const dragScroll = useDragScroll<HTMLUListElement>()
  const listRef = useRef<HTMLUListElement>(null)

  // Before the light of the step, which starts at the modifier.
  useLayoutEffect(() => {
    const list = listRef.current
    const item = list?.querySelector<HTMLElement>(`[data-modifier-id='${activeId}']`)
    if (!list || !item) return
    const [listPlace, place] = [list, item].map((element) => element.getBoundingClientRect())
    // Moves nothing when all modifiers fit.
    list.scrollBy(
      place.x + place.width / 2 - listPlace.x - listPlace.width / 2,
      place.y + place.height / 2 - listPlace.y - listPlace.height / 2,
    )
  }, [activeId])

  const move = (index: number, offset: -1 | 1) => {
    const ids = modifiers.map(({ id }) => id)
    const [moved] = ids.splice(index, 1)
    ids.splice(index + offset, 0, moved)
    onReorder(ids)
  }

  return (
    <section aria-label={t.modifierBar.label} className="h-full">
      {modifiers.length === 0 ? (
        <p className="flex h-full items-center justify-center text-center text-xs text-muted-foreground">
          <span className="rounded-lg bg-background/60 px-2 py-0.5">{t.modifierBar.empty}</span>
        </p>
      ) : (
        <ul
          ref={listRef}
          {...dragScroll}
          className={cn(
            'flex gap-1.5 select-none',
            // The faded edges are as wide as the padding, so they only cover what goes on.
            isVertical
              ? 'h-full flex-col overflow-y-auto mask-[linear-gradient(to_bottom,transparent,black_0.5rem_calc(100%-0.5rem),transparent)] py-2'
              : 'justify-center-safe overflow-x-auto mask-[linear-gradient(to_right,transparent,black_0.75rem_calc(100%-0.75rem),transparent)] px-3',
          )}
        >
          {modifiers.map((modifier, index) => (
            <li
              key={modifier.id}
              data-modifier-id={modifier.id}
              className={cn('shrink-0', !isVertical && 'max-w-30')}
            >
              <Popover.Root>
                <Popover.Trigger
                  data-active={modifier.id === activeId || undefined}
                  className="flex h-11 w-full min-w-16 cursor-pointer items-center justify-center gap-1 rounded-lg panel px-1.5 text-xs leading-tight font-medium transition-[color,border-color,box-shadow] outline-none hover:border-gold/60 focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset data-active:border-gold-light data-active:text-gold-light data-active:shadow-[inset_0_0_1.25rem_0.125rem_var(--gold)] data-active:ring-2 data-active:ring-gold-light data-active:duration-75 data-active:ring-inset data-[state=open]:border-gold data-[state=open]:ring-1 data-[state=open]:ring-gold data-[state=open]:ring-inset motion-reduce:transition-none"
                >
                  {isRelicId(modifier.definitionId) && (
                    <Gem aria-hidden className="size-3 shrink-0 text-gold" />
                  )}
                  <span className="line-clamp-2">{getModifierName(modifier.definitionId, t)}</span>
                </Popover.Trigger>
                <Popover.Portal>
                  <Popover.Content
                    side={isVertical ? 'right' : 'top'}
                    sideOffset={4}
                    collisionPadding={8}
                    aria-label={getModifierName(modifier.definitionId, t)}
                    className="z-50 flex w-80 max-w-[calc(100vw-1rem)] items-center gap-2 rounded-lg panel border-gold/60 p-2 shadow-lg outline-none"
                  >
                    <ModifierDetails
                      modifier={modifier}
                      canMoveLeft={canReorder && index > 0}
                      canMoveRight={canReorder && index < modifiers.length - 1}
                      onMove={(offset) => move(index, offset)}
                    />
                  </Popover.Content>
                </Popover.Portal>
              </Popover.Root>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

interface ModifierDetailsProps {
  modifier: ModifierInstance
  canMoveLeft: boolean
  canMoveRight: boolean
  onMove: (offset: -1 | 1) => void
}

function ModifierDetails({ modifier, canMoveLeft, canMoveRight, onMove }: ModifierDetailsProps) {
  const t = useMessages()
  const { definitionId, counters } = modifier
  const name = getModifierName(definitionId, t)
  const [count] = Object.values(counters)

  return (
    <>
      <p className="flex-1 text-sm">
        {isRelicId(definitionId) && `${t.modifierBar.relic} `}
        {getModifierDescription(definitionId, t)}
        {count !== undefined && ` ${t.modifierBar.count(count)}`}
      </p>
      <Button
        variant="outline"
        size="icon"
        className="size-11"
        aria-label={t.modifierBar.moveLeft(name)}
        disabled={!canMoveLeft}
        onClick={() => onMove(-1)}
      >
        <ArrowLeft aria-hidden />
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="size-11"
        aria-label={t.modifierBar.moveRight(name)}
        disabled={!canMoveRight}
        onClick={() => onMove(1)}
      >
        <ArrowRight aria-hidden />
      </Button>
    </>
  )
}
