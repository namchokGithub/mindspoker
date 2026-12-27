import { Coins } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router'

import { PageLayout } from '@/app/page-layout'
import { PalaceBackdrop } from '@/components/scene/palace-backdrop'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { classIds, type ClassId } from '@/content/classes'
import { getRelics, RELIC_SLOTS, relicIds, worksWithClass, type RelicId } from '@/content/relics'
import { Loadout } from '@/features/relics/loadout'
import { RelicCard } from '@/features/relics/relic-card'
import { useMessages } from '@/i18n/use-messages'
import { canContinueRun } from '@/lib/can-continue-run'
import { useGameStore } from '@/stores/game-store'
import {
  getActiveProfile,
  getBalance,
  getOwnedRelicIds,
  getUsedRelicIds,
  useProfilesStore,
} from '@/stores/profiles-store'
import { useRecordsStore } from '@/stores/records-store'

/** Long enough to ignore the second tap of a double tap. */
const DOUBLE_TAP_MS = 400

const statusFilters = ['all', 'owned', 'missing'] as const
type StatusFilter = (typeof statusFilters)[number]

export function RelicsPage() {
  const t = useMessages()
  const records = useRecordsStore()
  const profile = useProfilesStore(getActiveProfile)
  const game = useGameStore((state) => state.game)
  const { buyRelic, toggleRelic } = useProfilesStore()
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  // Null until the player chooses, which shows the class of the profile.
  const [chosenClass, setChosenClass] = useState<ClassId | 'all' | null>(null)
  const changedAt = useRef(-Infinity)
  const loadoutRef = useRef<HTMLHeadingElement>(null)
  const collectionRef = useRef<HTMLHeadingElement>(null)
  if (!profile) return null

  const classFilter = chosenClass ?? profile.classId
  const ownedIds = getOwnedRelicIds(profile, records)
  const usedIds = getUsedRelicIds(profile)
  const balance = getBalance(profile, records)
  const shownIds = relicIds.filter(
    (id) =>
      (classFilter === 'all' || worksWithClass(id, classFilter)) &&
      (statusFilter === 'all' || ownedIds.includes(id) === (statusFilter === 'owned')),
  )

  // A change moves or replaces the buttons, so a double tap must only change one relic.
  const change = (action: () => void, time: number) => {
    if (time - changedAt.current < DOUBLE_TAP_MS) return
    changedAt.current = time
    action()
  }
  // The pressed button goes away, so the keyboard focus moves to the heading above it.
  const remove = (id: RelicId, time: number) =>
    change(() => {
      toggleRelic(id)
      loadoutRef.current?.focus({ preventScroll: true })
    }, time)
  const choose = (id: RelicId, time: number) =>
    change(() => {
      if (ownedIds.includes(id)) toggleRelic(id)
      else buyRelic(id)
      collectionRef.current?.focus({ preventScroll: true })
    }, time)

  return (
    <PageLayout
      title={t.relics.title}
      status={
        <p
          aria-live="polite"
          className="flex items-center gap-1.5 font-semibold text-gold tabular-nums"
        >
          <Coins aria-hidden className="size-4" />
          {t.quests.coins(balance)}
        </p>
      }
    >
      <PalaceBackdrop isQuiet />
      <Loadout
        headingRef={loadoutRef}
        usedIds={usedIds}
        runRelicIds={canContinueRun(game) ? getRelics(game.config) : null}
        onRemove={remove}
      />
      <section aria-labelledby="collection-heading" className="flex flex-col gap-3 border-t pt-4">
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <h2
            ref={collectionRef}
            id="collection-heading"
            tabIndex={-1}
            className="text-lg font-semibold outline-none"
          >
            {t.relics.collection}
          </h2>
          <Link
            to="/quests"
            className="flex min-h-11 items-center rounded-lg text-sm text-gold underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring"
          >
            {t.relics.earnCoins}
          </Link>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div role="group" aria-label={t.relics.statusFilter} className="flex gap-1">
            {statusFilters.map((filter) => (
              <Button
                key={filter}
                variant="ghost"
                aria-pressed={filter === statusFilter}
                className="h-11 px-4 aria-pressed:border-gold aria-pressed:bg-accent aria-pressed:text-gold"
                onClick={() => setStatusFilter(filter)}
              >
                {t.relics.filters[filter]}
              </Button>
            ))}
          </div>
          <Select
            value={classFilter}
            onValueChange={(value) => setChosenClass(value as ClassId | 'all')}
          >
            <SelectTrigger aria-label={t.relics.classFilter} className="max-sm:w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-80">
              {classIds.map((id) => (
                <SelectItem key={id} value={id}>
                  {id === profile.classId ? t.relics.yourClass(t.classNames[id]) : t.classNames[id]}
                </SelectItem>
              ))}
              <SelectItem value="all">{t.relics.everyClass}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {shownIds.length > 0 ? (
          <ul className="grid gap-2 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
            {shownIds.map((id) => (
              <RelicCard
                key={id}
                id={id}
                isOwned={ownedIds.includes(id)}
                isUsed={usedIds.includes(id)}
                isFull={usedIds.length >= RELIC_SLOTS}
                balance={balance}
                activeClassId={profile.classId}
                onChoose={choose}
              />
            ))}
          </ul>
        ) : (
          <p className="rounded-lg panel p-4 text-center text-muted-foreground">
            {t.relics.noneFound}
          </p>
        )}
      </section>
    </PageLayout>
  )
}
