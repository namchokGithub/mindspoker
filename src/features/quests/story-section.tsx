import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'

import { RoyalButton } from '@/components/royal-button'
import { chapters, getCompletedChapters, getProgress, type Chapter } from '@/content/quests'
import type { MenuState } from '@/features/main-menu/menu-state'
import { QuestGoal } from '@/features/quests/quest-goal'
import { StoryJournal, type JournalEntry } from '@/features/quests/story-journal'
import { useMessages } from '@/i18n/use-messages'
import { canContinueRun } from '@/lib/can-continue-run'
import { formatNumber } from '@/lib/format-number'
import { useGameStore } from '@/stores/game-store'
import { useRecordsStore } from '@/stores/records-store'

/** The main quest. Only the current chapter shows its goal, and only completed ones their story. */
export function StorySection() {
  const t = useMessages()
  const records = useRecordsStore()
  const completedCount = getCompletedChapters(records).length

  const entries = chapters.map((chapter, index): JournalEntry => {
    const { id, goal, coins, relicId } = chapter
    const title = t.story.chapter(index + 1, t.chapterNames[id])
    if (index < completedCount) {
      const detail = <p className="leading-relaxed">{t.chapterStories[id]}</p>
      return { id, title, status: 'done', summary: t.quests.done, detail }
    }
    if (index > completedCount) return { id, title, status: 'locked', summary: t.story.locked }
    const progress = getProgress(chapter, records)
    return {
      id,
      title,
      status: 'current',
      summary: `${formatNumber(progress)}/${formatNumber(goal)}`,
      detail: (
        <>
          <QuestGoal text={t.chapterGoals[id](goal)} progress={progress} goal={goal} coins={coins}>
            {relicId && (
              <p className="text-sm">
                <span className="font-semibold text-gold">
                  {t.story.relic(t.relicNames[relicId])}
                </span>
                <span className="block text-muted-foreground">{t.relicDescriptions[relicId]}</span>
              </p>
            )}
          </QuestGoal>
          <ChapterLink chapter={chapter} />
        </>
      ),
    }
  })
  const defaultChapter = chapters[Math.min(completedCount, chapters.length - 1)]

  return (
    <section aria-labelledby="story-heading" className="flex flex-col gap-3">
      <h2 id="story-heading" className="text-lg font-semibold">
        {t.story.title}
      </h2>
      <p className="max-w-prose text-sm text-muted-foreground">{t.story.intro}</p>
      <StoryJournal entries={entries} defaultId={defaultChapter.id} />
    </section>
  )
}

/** Goes to where the player can work on the goal. */
function ChapterLink({ chapter: { stat } }: { chapter: Chapter }) {
  const t = useMessages()
  const game = useGameStore((state) => state.game)

  // The class stories are on this page.
  if (stat === 'classChapters') return null
  const isChallenge = stat === 'challenges'
  // A run in progress may not be in Hard.
  const canContinue = stat !== 'bestHardRound' && !isChallenge && canContinueRun(game)
  const menuState: MenuState = { choosing: isChallenge ? 'challenge' : 'difficulty' }
  return (
    <RoyalButton asChild className="mt-auto">
      <Link to={canContinue ? '/play' : '/'} state={canContinue ? undefined : menuState}>
        {canContinue
          ? t.menu.continueRun(game.round)
          : isChallenge
            ? t.story.goToChallenges
            : t.menu.newRun}
        <ArrowRight aria-hidden className="size-4.5" />
      </Link>
    </RoyalButton>
  )
}
