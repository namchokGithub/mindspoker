import type { Ref } from 'react'

import { Button } from '@/components/ui/button'
import { RELIC_SLOTS, type RelicId } from '@/content/relics'
import { relicIcons } from '@/features/relics/relic-icons'
import { useMessages } from '@/i18n/use-messages'

interface LoadoutProps {
  headingRef: Ref<HTMLHeadingElement>
  usedIds: RelicId[]
  /** Relics of the run in progress, which keeps the ones it started with. Null without a run. */
  runRelicIds: RelicId[] | null
  onRemove: (id: RelicId, time: number) => void
}

/** The relics of the next run, with a place for each free slot. */
export function Loadout({ headingRef, usedIds, runRelicIds, onRemove }: LoadoutProps) {
  const t = useMessages()

  return (
    <section aria-labelledby="loadout-heading" className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2
          ref={headingRef}
          id="loadout-heading"
          tabIndex={-1}
          className="text-lg font-semibold outline-none"
        >
          {t.relics.loadout}
        </h2>
        <p aria-live="polite" className="font-score font-bold tabular-nums">
          <span className="sr-only">{t.relics.loadout} </span>
          {usedIds.length}/{RELIC_SLOTS}
        </p>
      </div>
      <ul className="grid grid-cols-3 gap-2 sm:gap-3">
        {Array.from({ length: RELIC_SLOTS }, (_, index) => {
          const id = usedIds.at(index)
          if (!id) {
            return (
              <li
                key={index}
                className="flex min-h-44 sm:min-h-60 items-center justify-center rounded-lg border border-dashed border-input bg-background/60 p-2 text-center text-sm text-muted-foreground"
              >
                {t.relics.emptySlot}
              </li>
            )
          }
          const Icon = relicIcons[id]
          return (
            <li
              key={id}
              className="flex min-h-44 sm:min-h-60 flex-col items-center gap-2 rounded-lg panel border-gold p-2 text-center ring-1 ring-gold sm:p-4"
            >
              <Icon aria-hidden className="mt-1 size-8 shrink-0 text-gold" />
              <div className="flex flex-1 flex-col justify-center gap-1">
                <h3 className="font-sans text-sm leading-tight font-semibold sm:text-base">
                  {t.relicNames[id]}
                </h3>
                <p className="text-sm text-muted-foreground max-sm:hidden">
                  {t.relicDescriptions[id]}
                </p>
                {runRelicIds && !runRelicIds.includes(id) && (
                  <p className="text-xs font-medium text-gold">{t.relics.fromNextRun}</p>
                )}
              </div>
              <Button
                variant="outline"
                className="h-11 w-full px-1"
                aria-label={`${t.relicNames[id]}: ${t.relics.remove}`}
                onClick={(event) => onRemove(id, event.timeStamp)}
              >
                {t.relics.remove}
              </Button>
            </li>
          )
        })}
      </ul>
      <p className="text-sm text-muted-foreground">{t.relics.description}</p>
    </section>
  )
}
