import { BookOpen, CircleCheck } from 'lucide-react'
import { motion } from 'motion/react'

import type { ClassChapter } from '@/content/class-stories'
import { chapters, RUN_WIN_COINS, type Chapter, type Quest } from '@/content/quests'
import { useMessages } from '@/i18n/use-messages'

export interface QuestResults {
  quests: Quest[]
  completedChapters: Chapter[]
  completedClassChapters: ClassChapter[]
  hasWonRun: boolean
}

interface QuestNoticeProps {
  /** Changes when the notice should play again. */
  noticeId: number | undefined
  results: QuestResults | null
}

/** Fades out on its own, is above dialogs, and never blocks a tap. The Quests page keeps the result. */
export function QuestNotice({ noticeId, results }: QuestNoticeProps) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-0 z-60 flex justify-center p-2"
    >
      {results && (
        <motion.div
          key={noticeId}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: 6, times: [0, 0.04, 0.92, 1] }}
          className="w-full max-w-sm rounded-lg panel border-2 border-gold px-4 py-2 shadow-lg"
        >
          <QuestList {...results} />
        </motion.div>
      )}
    </div>
  )
}

/** The quests and chapters that an action completed. */
export function QuestList({
  quests,
  completedChapters,
  completedClassChapters,
  hasWonRun,
}: QuestResults) {
  const t = useMessages()

  return (
    <ul className="flex flex-col gap-1 text-left text-sm">
      {hasWonRun && (
        <li className="flex gap-2">
          <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-gold" />
          <span>
            <span className="font-semibold">{t.quests.runWon}</span>{' '}
            <span className="text-gold">{t.quests.reward(RUN_WIN_COINS)}</span>
          </span>
        </li>
      )}
      {completedChapters.map((chapter) => (
        <li key={chapter.id} className="flex gap-2">
          <BookOpen aria-hidden className="mt-0.5 size-4 shrink-0 text-gold" />
          <span>
            <span className="font-semibold">
              {t.story.completedChapter(chapters.indexOf(chapter) + 1, t.chapterNames[chapter.id])}
            </span>{' '}
            <span className="text-gold">
              {t.quests.reward(chapter.coins)}
              {chapter.relicId && ` ${t.story.relic(t.relicNames[chapter.relicId])}`}
            </span>{' '}
            {t.story.readInQuests}
          </span>
        </li>
      ))}
      {completedClassChapters.map(({ id, classId, coins }) => (
        <li key={id} className="flex gap-2">
          <BookOpen aria-hidden className="mt-0.5 size-4 shrink-0 text-gold" />
          <span>
            <span className="font-semibold">
              {t.classStory.completed(t.classNames[classId], t.classChapterNames[id])}
            </span>{' '}
            <span className="text-gold">{t.quests.reward(coins)}</span> {t.story.readInQuests}
          </span>
        </li>
      ))}
      {quests.map(({ id, coins, unlocks }) => (
        <li key={id} className="flex gap-2">
          <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-gold" />
          <span>
            <span className="font-semibold">{t.quests.completedQuest(t.questNames[id])}</span>{' '}
            <span className="text-gold">
              {t.quests.reward(coins)}
              {unlocks && ` ${t.quests.unlocks(t.classNames[unlocks])}`}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}
