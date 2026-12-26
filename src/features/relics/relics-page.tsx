import { CircleCheck, Coins } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router'

import { PageLayout } from '@/app/page-layout'
import { Button } from '@/components/ui/button'
import { RELIC_SLOTS, relicIds, relics, type RelicId } from '@/content/relics'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'
import { getActiveProfile, getBalance, useProfilesStore } from '@/stores/profiles-store'
import { useRecordsStore } from '@/stores/records-store'

/** Long enough to ignore the second tap of a double tap. */
const DOUBLE_TAP_MS = 400

export function RelicsPage() {
  const t = useMessages()
  const records = useRecordsStore()
  const profile = useProfilesStore(getActiveProfile)
  const { buyRelic, toggleRelic } = useProfilesStore()
  const changedAt = useRef(-Infinity)
  if (!profile) return null

  const { ownedRelicIds, relicIds: usedIds } = profile
  const balance = getBalance(profile, records)
  const isFull = usedIds.length >= RELIC_SLOTS

  // The same button buys and then removes, so a double tap must only buy.
  const change = (id: RelicId, time: number) => {
    if (time - changedAt.current < DOUBLE_TAP_MS) return
    changedAt.current = time
    if (ownedRelicIds.includes(id)) toggleRelic(id)
    else buyRelic(id)
  }

  return (
    <PageLayout title={t.relics.title} className="max-w-2xl">
      <div className="flex flex-col gap-1">
        <p aria-live="polite" className="flex flex-wrap justify-between gap-x-4 font-semibold">
          <span>{t.relics.used(usedIds.length, RELIC_SLOTS)}</span>
          <span className="flex items-center gap-1.5 text-primary tabular-nums">
            <Coins aria-hidden className="size-4" />
            {t.quests.coins(balance)}
          </span>
        </p>
        <p className="text-sm text-muted-foreground">{t.relics.description}</p>
        <Link
          to="/quests"
          className="flex min-h-11 items-center self-start rounded-lg text-sm text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring"
        >
          {t.relics.earnCoins}
        </Link>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {relicIds.map((id) => {
          const { price } = relics[id]
          const name = t.relicNames[id]
          const isOwned = ownedRelicIds.includes(id)
          const isUsed = usedIds.includes(id)
          const missing = isOwned ? 0 : price - balance
          const isDisabled = missing > 0 || (isOwned && !isUsed && isFull)
          const label = isUsed
            ? t.relics.remove
            : isOwned
              ? isFull
                ? t.relics.slotsFull
                : t.relics.use
              : missing > 0
                ? t.relics.needCoins(missing)
                : t.relics.buy(price)
          return (
            <li
              key={id}
              className={cn(
                'flex flex-col justify-between gap-3 rounded-lg border bg-card p-4',
                isUsed && 'border-primary ring-1 ring-primary',
              )}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-sans font-semibold">{name}</h2>
                  <p className="flex shrink-0 items-center gap-1 text-sm font-medium text-primary tabular-nums">
                    {isUsed && <CircleCheck aria-hidden className="size-4" />}
                    {isUsed ? t.relics.inUse : isOwned ? t.relics.owned : t.quests.coins(price)}
                  </p>
                </div>
                <p className="text-sm text-muted-foreground">{t.relicDescriptions[id]}</p>
              </div>
              <Button
                variant={isUsed ? 'outline' : 'secondary'}
                className="h-11"
                aria-label={`${name}: ${label}`}
                disabled={isDisabled}
                onClick={(event) => change(id, event.timeStamp)}
              >
                {label}
              </Button>
            </li>
          )
        })}
      </ul>
    </PageLayout>
  )
}
