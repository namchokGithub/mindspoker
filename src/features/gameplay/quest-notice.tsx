import { BookOpen, CircleCheck } from 'lucide-react'
import { motion } from 'motion/react'

import type { ClassChapter } from '@/content/class-stories'
import { chapters, RUN_WIN_COINS, type Chapter, type Quest } from '@/content/quests'
import { useMessages } from '@/i18n/use-messages'

interface QuestNoticeProps {
  /** Changes when the notice should play again. */
  noticeId: number | undefined
  quests: Quest[]
  completedChapters: Chapter[]
  completedClassChapters: ClassChapter[]
  hasWonRun: boolean
}

/** Fades out on its own, is above dialogs, and never blocks a tap. The Quests page keeps the result. */
export function QuestNotice({
  noticeId,
  quests,
  completedChapters,
  completedClassChapters,
  hasWonRun,
}: QuestNoticeProps) {
  const t = useMessages()

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-0 z-60 flex justify-center p-2"
    >
      {(quests.length > 0 ||
        completedChapters.length > 0 ||
        completedClassChapters.length > 0 ||
        hasWonRun) && (
        <motion.ul
          key={noticeId}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: 6, times: [0, 0.04, 0.92, 1] }}
          className="flex w-full max-w-sm flex-col gap-1 rounded-lg border-2 border-primary bg-card px-4 py-2 text-sm shadow-lg"
        >
          {hasWonRun && (
            <li className="flex gap-2">
              <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>
                <span className="font-semibold">{t.quests.runWon}</span>{' '}
                <span className="text-primary">{t.quests.reward(RUN_WIN_COINS)}</span>
              </span>
            </li>
          )}
          {completedChapters.map((chapter) => (
            <li key={chapter.id} className="flex gap-2">
              <BookOpen aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>
                <span className="font-semibold">
                  {t.story.completedChapter(
                    chapters.indexOf(chapter) + 1,
                    t.chapterNames[chapter.id],
                  )}
                </span>{' '}
                <span className="text-primary">
                  {t.quests.reward(chapter.coins)}
                  {chapter.relicId && ` ${t.story.relic(t.relicNames[chapter.relicId])}`}
                </span>{' '}
                {t.story.readInQuests}
              </span>
            </li>
          ))}
          {completedClassChapters.map(({ id, classId, coins }) => (
            <li key={id} className="flex gap-2">
              <BookOpen aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>
                <span className="font-semibold">
                  {t.classStory.completed(t.classNames[classId], t.classChapterNames[id])}
                </span>{' '}
                <span className="text-primary">{t.quests.reward(coins)}</span>{' '}
                {t.story.readInQuests}
              </span>
            </li>
          ))}
          {quests.map(({ id, coins, unlocks }) => (
            <li key={id} className="flex gap-2">
              <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>
                <span className="font-semibold">{t.quests.completedQuest(t.questNames[id])}</span>{' '}
                <span className="text-primary">
                  {t.quests.reward(coins)}
                  {unlocks && ` ${t.quests.unlocks(t.classNames[unlocks])}`}
                </span>
              </span>
            </li>
          ))}
        </motion.ul>
      )}
    </div>
  )
}
