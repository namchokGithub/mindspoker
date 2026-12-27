import { CircleCheck, Lock } from 'lucide-react'

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { classChapters, getClassProgress, getCompletedClassChapters } from '@/content/class-stories'
import { classIds } from '@/content/classes'
import { isClassUnlocked } from '@/content/quests'
import { ProgressBar } from '@/features/quests/progress-bar'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'
import { useRecordsStore } from '@/stores/records-store'

/** Two scenes for each class. A scene can be read after its goal is reached. */
export function ClassStories() {
  const t = useMessages()
  const records = useRecordsStore()
  const completed = getCompletedClassChapters(records.classStats)

  return (
    <section aria-labelledby="class-stories-heading" className="flex flex-col gap-2">
      <h2 id="class-stories-heading" className="text-lg font-semibold">
        {t.classStory.title}
      </h2>
      <p className="text-sm text-muted-foreground">{t.classStory.description}</p>
      <ul className="flex flex-col gap-2">
        {classIds.map((classId) => {
          const scenes = classChapters.filter((chapter) => chapter.classId === classId)
          const current = scenes.find((chapter) => !completed.includes(chapter))
          const isUnlocked = isClassUnlocked(classId, records)
          const progress = current ? getClassProgress(current, records.classStats) : 0
          return (
            <li
              key={classId}
              className={cn(
                'flex flex-col gap-2 rounded-lg border bg-card p-4',
                !isUnlocked && 'border-dashed text-muted-foreground',
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-sans font-semibold">{t.classNames[classId]}</h3>
                <p
                  className={cn(
                    'flex shrink-0 items-center gap-1 text-sm font-medium tabular-nums',
                    !current && 'text-primary',
                  )}
                >
                  {!current ? (
                    <>
                      <CircleCheck aria-hidden className="size-4" />
                      {t.quests.done}
                    </>
                  ) : isUnlocked ? (
                    `${progress}/${current.goal}`
                  ) : (
                    <>
                      <Lock aria-hidden className="size-4" />
                      {t.story.locked}
                    </>
                  )}
                </p>
              </div>
              {scenes
                .filter((chapter) => completed.includes(chapter))
                .map(({ id }) => (
                  <Collapsible key={id}>
                    <CollapsibleTrigger>{t.classChapterNames[id]}</CollapsibleTrigger>
                    <CollapsibleContent>
                      <p className="leading-relaxed">{t.classChapterStories[id]}</p>
                    </CollapsibleContent>
                  </Collapsible>
                ))}
              {current && isUnlocked && (
                <>
                  <p className="text-sm text-muted-foreground">
                    {current === scenes[0]
                      ? t.classStory.firstGoal(current.goal, t.classNames[classId])
                      : t.classStory.secondGoals[classId](current.goal)}
                  </p>
                  <ProgressBar progress={progress} goal={current.goal} />
                  <p className="text-sm">{t.quests.reward(current.coins)}</p>
                </>
              )}
              {!isUnlocked && (
                <p className="text-sm">{t.relics.unlockFirst(t.classNames[classId])}</p>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
