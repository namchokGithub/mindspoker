import { Coins } from 'lucide-react'
import { Link } from 'react-router'

import { PageLayout } from '@/app/page-layout'
import { PalaceBackdrop } from '@/components/scene/palace-backdrop'
import { getCompletedQuests, quests, RUN_WIN_COINS } from '@/content/quests'
import { ClassStories } from '@/features/quests/class-stories'
import { ProgressBar } from '@/features/quests/progress-bar'
import { SideQuests } from '@/features/quests/side-quests'
import { StorySection } from '@/features/quests/story-section'
import { useMessages } from '@/i18n/use-messages'
import { getActiveProfile, getBalance, useProfilesStore } from '@/stores/profiles-store'
import { useRecordsStore } from '@/stores/records-store'

export function QuestsPage() {
  const t = useMessages()
  const records = useRecordsStore()
  const profile = useProfilesStore(getActiveProfile)
  if (!profile) return null

  const completedCount = getCompletedQuests(records).length

  return (
    <PageLayout
      title={t.quests.title}
      status={
        <p className="flex items-center gap-1.5 font-semibold text-gold tabular-nums">
          <Coins aria-hidden className="size-4" />
          {t.quests.coins(getBalance(profile, records))}
        </p>
      }
    >
      <PalaceBackdrop isQuiet />
      <div className="flex flex-col gap-2 rounded-lg panel px-4 pt-4 pb-1">
        <p className="font-semibold">{t.quests.completed(completedCount, quests.length)}</p>
        <ProgressBar progress={completedCount} goal={quests.length} />
        <div className="flex flex-wrap items-center justify-between gap-x-4 text-sm">
          <p className="text-muted-foreground">{t.quests.runCoins(RUN_WIN_COINS)}</p>
          <Link
            to="/relics"
            className="flex min-h-11 items-center rounded-lg text-gold underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring"
          >
            {t.quests.spendCoins}
          </Link>
        </div>
      </div>
      <StorySection />
      <ClassStories activeClassId={profile.classId} />
      <SideQuests />
    </PageLayout>
  )
}
