import { ChevronDown, CircleCheck, CircleDot, Lock, type LucideIcon } from 'lucide-react'
import { useId, useState, type CSSProperties, type ReactNode } from 'react'

import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'
import { useMediaQuery } from '@/lib/use-media-query'

/** Only one entry can be current. It is always open on narrow screens. */
type EntryStatus = 'done' | 'current' | 'open' | 'locked'

export interface JournalEntry {
  id: string
  title: string
  status: EntryStatus
  /** Short text on the right of the title. */
  summary: string
  /** Not needed for locked entries, which cannot be opened. */
  detail?: ReactNode
}

interface StoryJournalProps {
  entries: JournalEntry[]
  /** Open until the player chooses another one. */
  defaultId: string
}

const icons: Record<EntryStatus, LucideIcon> = {
  done: CircleCheck,
  current: CircleDot,
  open: CircleDot,
  locked: Lock,
}

/**
 * A timeline. On wide screens, the open entry is shown in a panel beside it, and on narrow screens
 * below its own title. The panel follows its title in the document, so the keyboard order is the
 * same for both.
 */
export function StoryJournal({ entries, defaultId }: StoryJournalProps) {
  const t = useMessages()
  const baseId = useId()
  // The same width as the md classes below.
  const isWide = useMediaQuery('(min-width: 48rem)')
  // Null after the player closed the open entry, which is only possible on narrow screens.
  const [chosenId, setChosenId] = useState<string | null>(defaultId)
  const openId = isWide ? (chosenId ?? defaultId) : chosenId

  return (
    <ol
      className="flex flex-col gap-2 md:grid md:grid-cols-[1.5rem_minmax(13rem,2fr)_5fr] md:gap-x-3"
      // The last row takes the rest of the height when the panel is taller than the list.
      style={{ gridTemplateRows: `repeat(${entries.length}, auto) 1fr` }}
    >
      {entries.map(({ id, title, status, summary, detail }, index) => {
        const Icon = icons[status]
        const isCard = status === 'current' && !isWide
        const isOpen = detail !== undefined && (id === openId || isCard)
        const detailId = `${baseId}-${id}`
        const rowClassName = cn(
          'flex min-h-11 w-full items-center gap-3 rounded-lg panel px-3 py-2 text-left',
          status === 'locked' && 'border-dashed text-muted-foreground',
        )
        const row = (
          <>
            <span className="min-w-0 flex-1 font-semibold">{title}</span>
            <span
              className={cn(
                'shrink-0 text-xs font-medium tabular-nums',
                status === 'done' ? 'text-gold' : 'text-muted-foreground',
              )}
            >
              {summary}
            </span>
          </>
        )
        return (
          <li
            key={id}
            className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3 md:contents"
            style={{ '--row': index + 1 } as CSSProperties}
          >
            <span
              aria-hidden
              className="relative flex justify-center pt-3 max-md:row-span-2 md:col-start-1 md:row-start-(--row)"
            >
              {index < entries.length - 1 && (
                <span
                  className={cn(
                    'absolute top-9 -bottom-4 w-px',
                    status === 'done' ? 'bg-gold/70' : 'bg-input',
                  )}
                />
              )}
              <Icon
                className={cn(
                  'size-5 shrink-0',
                  status === 'locked' ? 'text-muted-foreground' : 'text-gold',
                )}
              />
            </span>
            {!isCard && (
              <h3 className="font-sans md:col-start-2 md:row-start-(--row)">
                {detail === undefined ? (
                  <span className={rowClassName}>{row}</span>
                ) : (
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={isOpen ? detailId : undefined}
                    onClick={() => setChosenId(isOpen && !isWide ? null : id)}
                    className={cn(
                      rowClassName,
                      'cursor-pointer transition-colors outline-none hover:border-gold/60 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring motion-reduce:transition-none',
                      isOpen &&
                        'md:border-gold md:bg-accent md:hover:border-gold md:hover:bg-accent',
                    )}
                  >
                    {row}
                    <ChevronDown
                      aria-hidden
                      className={cn(
                        'size-4 shrink-0 text-gold transition-transform duration-150 motion-reduce:transition-none md:hidden',
                        isOpen && 'rotate-180',
                      )}
                    />
                  </button>
                )}
              </h3>
            )}
            {isOpen && (
              <div
                id={detailId}
                className={cn(
                  'flex flex-col gap-4 rounded-lg panel p-4 md:col-start-3 md:row-span-full md:row-start-1 md:rounded-xl md:border-gold/60 md:p-6',
                  isCard ? 'border-gold ring-1 ring-gold' : 'max-md:mt-1',
                )}
              >
                {(isCard || isWide) && (
                  <div className="flex flex-col gap-1">
                    {status !== 'open' && (
                      <p className="text-sm font-medium text-gold">
                        {status === 'done' ? t.quests.done : t.story.current}
                      </p>
                    )}
                    {/* On wide screens, the button in the list is the heading. */}
                    {isCard ? (
                      <h3 className="text-2xl font-semibold font-heading">{title}</h3>
                    ) : (
                      <p aria-hidden className="text-2xl font-semibold font-heading">
                        {title}
                      </p>
                    )}
                  </div>
                )}
                {detail}
              </div>
            )}
          </li>
        )
      })}
    </ol>
  )
}
