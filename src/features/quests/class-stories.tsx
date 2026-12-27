import { classChapters, getClassProgress, getCompletedClassChapters } from '@/content/class-stories'
import { classIds, type ClassId } from '@/content/classes'
import { isClassUnlocked } from '@/content/quests'
import { QuestGoal } from '@/features/quests/quest-goal'
import { StoryJournal, type JournalEntry } from '@/features/quests/story-journal'
import { useMessages } from '@/i18n/use-messages'
import { useRecordsStore } from '@/stores/records-store'

/** Two scenes for each class. A scene can be read after its goal is reached. */
export function ClassStories({ activeClassId }: { activeClassId: ClassId }) {
  const t = useMessages()
  const records = useRecordsStore()
  const completed = getCompletedClassChapters(records.classStats)

  const entries = classIds.map((classId): JournalEntry => {
    const title = t.classNames[classId]
    if (!isClassUnlocked(classId, records)) {
      return { id: classId, title, status: 'locked', summary: t.story.locked }
    }
    const scenes = classChapters.filter((chapter) => chapter.classId === classId)
    const readable = scenes.filter((chapter) => completed.includes(chapter))
    const current = scenes.find((chapter) => !completed.includes(chapter))
    return {
      id: classId,
      title,
      status: current ? 'open' : 'done',
      summary: current ? t.classStory.scenes(readable.length, scenes.length) : t.quests.done,
      detail: (
        <>
          {readable.map(({ id }) => (
            <div key={id} className="flex flex-col gap-1">
              <h4 className="font-semibold text-gold">{t.classChapterNames[id]}</h4>
              <p className="leading-relaxed">{t.classChapterStories[id]}</p>
            </div>
          ))}
          {current && (
            <QuestGoal
              text={
                current === scenes[0]
                  ? t.classStory.firstGoal(current.goal, title)
                  : t.classStory.secondGoals[classId](current.goal)
              }
              progress={getClassProgress(current, records.classStats)}
              goal={current.goal}
              coins={current.coins}
            />
          )}
        </>
      ),
    }
  })

  return (
    <section aria-labelledby="class-stories-heading" className="flex flex-col gap-3">
      <h2 id="class-stories-heading" className="text-lg font-semibold">
        {t.classStory.title}
      </h2>
      <p className="max-w-prose text-sm text-muted-foreground">{t.classStory.description}</p>
      <StoryJournal entries={entries} defaultId={activeClassId} />
    </section>
  )
}
