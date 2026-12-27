import { CircleCheck, Coins } from 'lucide-react'
import { Link } from 'react-router'

import { PageLayout } from '@/app/page-layout'
import { getCompletedQuests, getProgress, quests, RUN_WIN_COINS } from '@/content/quests'
import { ClassStories } from '@/features/quests/class-stories'
import { ProgressBar } from '@/features/quests/progress-bar'
import { StorySection } from '@/features/quests/story-section'
import { useMessages } from '@/i18n/use-messages'
import { formatNumber } from '@/lib/format-number'
import { cn } from '@/lib/utils'
import { getActiveProfile, getBalance, useProfilesStore } from '@/stores/profiles-store'
import { useRecordsStore } from '@/stores/records-store'

export function QuestsPage() {
  const t = useMessages()
  const records = useRecordsStore()
  const profile = useProfilesStore(getActiveProfile)

  return (
    <PageLayout title={t.quests.title} className="max-w-2xl">
      <div className="flex flex-col gap-1">
        <p className="flex flex-wrap justify-between gap-x-4 font-semibold">
          <span>{t.quests.completed(getCompletedQuests(records).length, quests.length)}</span>
          <span className="flex items-center gap-1.5 text-primary tabular-nums">
            <Coins aria-hidden className="size-4" />
            {t.quests.coins(profile ? getBalance(profile, records) : 0)}
          </span>
        </p>
        <p className="text-sm text-muted-foreground">{t.quests.runCoins(RUN_WIN_COINS)}</p>
        <Link
          to="/relics"
          className="flex min-h-11 items-center self-start rounded-lg text-sm text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring"
        >
          {t.quests.spendCoins}
        </Link>
      </div>
      <StorySection />
      <ClassStories />
      <section aria-labelledby="side-heading" className="flex flex-col gap-2">
        <h2 id="side-heading" className="text-lg font-semibold">
          {t.quests.side}
        </h2>
        <ul className="flex flex-col gap-2">
          {quests.map((quest) => {
            const { id, goal, coins, unlocks } = quest
            const progress = getProgress(quest, records)
            const isCompleted = progress === goal
            return (
              <li key={id} className="flex flex-col gap-2 rounded-lg border bg-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">{t.questNames[id]}</h3>
                    <p className="text-sm text-muted-foreground">{t.questDescriptions[id](goal)}</p>
                  </div>
                  <p
                    className={cn(
                      'flex shrink-0 items-center gap-1 text-sm font-medium tabular-nums',
                      isCompleted && 'text-primary',
                    )}
                  >
                    {isCompleted ? (
                      <>
                        <CircleCheck aria-hidden className="size-4" />
                        {t.quests.done}
                      </>
                    ) : (
                      `${formatNumber(progress)}/${formatNumber(goal)}`
                    )}
                  </p>
                </div>
                <ProgressBar progress={progress} goal={goal} />
                <p className="text-sm">
                  {t.quests.reward(coins)}
                  {unlocks && (
                    <>
                      {' '}
                      <span className="font-semibold text-primary">
                        {t.quests.unlocks(t.classNames[unlocks])}
                      </span>
                      <span className="block text-muted-foreground">{t.classRules[unlocks]}</span>
                    </>
                  )}
                </p>
              </li>
            )
          })}
        </ul>
      </section>
    </PageLayout>
  )
}
