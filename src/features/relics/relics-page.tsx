import { CircleCheck, Coins } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router'

import { PageLayout } from '@/app/page-layout'
import { Button } from '@/components/ui/button'
import { chapters, isClassUnlocked } from '@/content/quests'
import {
  getRelics,
  isStoryRelic,
  RELIC_SLOTS,
  relicIds,
  relics,
  worksWithClass,
  type RelicId,
} from '@/content/relics'
import { useMessages } from '@/i18n/use-messages'
import { canContinueRun } from '@/lib/can-continue-run'
import { cn } from '@/lib/utils'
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

export function RelicsPage() {
  const t = useMessages()
  const records = useRecordsStore()
  const profile = useProfilesStore(getActiveProfile)
  const game = useGameStore((state) => state.game)
  const { buyRelic, toggleRelic } = useProfilesStore()
  const changedAt = useRef(-Infinity)
  if (!profile) return null

  const { classId: activeClassId } = profile
  const ownedRelicIds = getOwnedRelicIds(profile, records)
  const usedIds = getUsedRelicIds(profile)
  const balance = getBalance(profile, records)
  // Null without a run in progress. A run keeps the relics it started with.
  const runRelicIds = canContinueRun(game) ? getRelics(game.config) : null
  const isFull = usedIds.length >= RELIC_SLOTS

  // The same button buys and then removes, so a double tap must only buy.
  const change = (id: RelicId, time: number) => {
    if (time - changedAt.current < DOUBLE_TAP_MS) return
    changedAt.current = time
    if (ownedRelicIds.includes(id)) toggleRelic(id)
    else buyRelic(id)
  }

  const renderRelic = (id: RelicId) => {
    const { price, classId } = relics[id]
    const name = t.relicNames[id]
    const isOwned = ownedRelicIds.includes(id)
    const isUsed = usedIds.includes(id)
    const missing = isOwned ? 0 : price - balance
    const isLocked = classId !== undefined && !isClassUnlocked(classId, records)
    const isOtherClass = !worksWithClass(id, activeClassId)
    const isMissingStory = isStoryRelic(id) && !isOwned
    const chapterNumber = chapters.findIndex(({ relicId }) => relicId === id) + 1
    const isDisabled =
      isLocked || isMissingStory || missing > 0 || (isOwned && !isUsed && (isFull || isOtherClass))
    const getLabel = () => {
      if (isUsed) return t.relics.remove
      if (classId && isLocked) return t.relics.unlockFirst(t.classNames[classId])
      if (isMissingStory) return t.relics.completeChapter(chapterNumber)
      if (missing > 0) return t.relics.needCoins(missing)
      if (!isOwned) return t.relics.buy(price)
      if (classId && isOtherClass) return t.relics.onlyFor(t.classNames[classId])
      return isFull ? t.relics.slotsFull : t.relics.use
    }
    const label = getLabel()
    return (
      <li
        key={id}
        className={cn(
          'flex flex-col justify-between gap-3 rounded-lg panel p-4',
          isUsed && 'border-gold ring-1 ring-gold',
        )}
      >
        <div>
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-sans font-semibold">{name}</h3>
            <p className="flex shrink-0 items-center gap-1 text-sm font-medium text-gold tabular-nums">
              {isUsed && <CircleCheck aria-hidden className="size-4" />}
              {isUsed
                ? runRelicIds && !runRelicIds.includes(id)
                  ? t.relics.fromNextRun
                  : t.relics.inUse
                : isOwned
                  ? t.relics.owned
                  : !isMissingStory && t.quests.coins(price)}
            </p>
          </div>
          {classId && <p className="text-xs font-medium text-gold">{t.classNames[classId]}</p>}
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
  }

  return (
    <PageLayout title={t.relics.title} className="max-w-2xl">
      <div className="flex flex-col gap-1">
        <p aria-live="polite" className="flex flex-wrap justify-between gap-x-4 font-semibold">
          <span>{t.relics.used(usedIds.length, RELIC_SLOTS)}</span>
          <span className="flex items-center gap-1.5 text-gold tabular-nums">
            <Coins aria-hidden className="size-4" />
            {t.quests.coins(balance)}
          </span>
        </p>
        <p className="text-sm text-muted-foreground">{t.relics.description}</p>
        <Link
          to="/quests"
          className="flex min-h-11 items-center self-start rounded-lg text-sm text-gold underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring"
        >
          {t.relics.earnCoins}
        </Link>
      </div>
      {[
        {
          title: t.relics.general,
          ids: relicIds.filter((id) => !relics[id].classId && !isStoryRelic(id)),
        },
        {
          title: t.relics.classOnly,
          description: t.relics.classOnlyDescription,
          ids: relicIds.filter((id) => relics[id].classId),
        },
        {
          title: t.relics.fromStory,
          description: t.relics.fromStoryDescription,
          ids: relicIds.filter(isStoryRelic),
        },
      ].map(({ title, description, ids }) => (
        <section key={title} aria-label={title} className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">{title}</h2>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
          <ul className="grid gap-2 sm:grid-cols-2">{ids.map(renderRelic)}</ul>
        </section>
      ))}
    </PageLayout>
  )
}
