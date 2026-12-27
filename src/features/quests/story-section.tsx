import { CircleCheck, Lock } from 'lucide-react'

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { chapters, getCompletedChapters, getProgress } from '@/content/quests'
import { ProgressBar } from '@/features/quests/progress-bar'
import { useMessages } from '@/i18n/use-messages'
import { formatNumber } from '@/lib/format-number'
import { cn } from '@/lib/utils'
import { useRecordsStore } from '@/stores/records-store'

/** The main quest. Only the current chapter shows its goal, and only completed ones their story. */
export function StorySection() {
  const t = useMessages()
  const records = useRecordsStore()
  const completedCount = getCompletedChapters(records).length

  return (
    <section aria-labelledby="story-heading" className="flex flex-col gap-2">
      <h2 id="story-heading" className="text-lg font-semibold">
        {t.story.title}
      </h2>
      <p className="text-sm text-muted-foreground">{t.story.intro}</p>
      <ol className="flex flex-col gap-2">
        {chapters.map((chapter, index) => {
          const { id, goal, coins, relicId } = chapter
          const isCompleted = index < completedCount
          const isLocked = index > completedCount
          const progress = getProgress(chapter, records)
          return (
            <li
              key={id}
              className={cn(
                'flex flex-col gap-2 rounded-lg border bg-card p-4',
                isLocked && 'border-dashed text-muted-foreground',
                index === completedCount && 'border-primary',
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold">{t.story.chapter(index + 1, t.chapterNames[id])}</h3>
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
                  ) : isLocked ? (
                    <>
                      <Lock aria-hidden className="size-4" />
                      {t.story.locked}
                    </>
                  ) : (
                    `${formatNumber(progress)}/${formatNumber(goal)}`
                  )}
                </p>
              </div>
              {isCompleted && (
                <Collapsible defaultOpen={index === completedCount - 1}>
                  <CollapsibleTrigger>{t.story.read}</CollapsibleTrigger>
                  <CollapsibleContent>
                    <p className="leading-relaxed">{t.chapterStories[id]}</p>
                  </CollapsibleContent>
                </Collapsible>
              )}
              {index === completedCount && (
                <>
                  <p className="text-sm text-muted-foreground">{t.chapterGoals[id](goal)}</p>
                  <ProgressBar progress={progress} goal={goal} />
                  <p className="text-sm">
                    {t.quests.reward(coins)}
                    {relicId && (
                      <>
                        {' '}
                        <span className="font-semibold text-primary">
                          {t.story.relic(t.relicNames[relicId])}
                        </span>
                        <span className="block text-muted-foreground">
                          {t.relicDescriptions[relicId]}
                        </span>
                      </>
                    )}
                  </p>
                </>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
