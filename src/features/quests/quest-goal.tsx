import type { ReactNode } from 'react'

import { ProgressBar } from '@/features/quests/progress-bar'
import { useMessages } from '@/i18n/use-messages'
import { formatNumber } from '@/lib/format-number'

interface QuestGoalProps {
  text: string
  progress: number
  goal: number
  coins: number
  /** More rewards, after the coins. */
  children?: ReactNode
}

/** What to do for a story, how far the player is, and what it pays. */
export function QuestGoal({ text, progress, goal, coins, children }: QuestGoalProps) {
  const t = useMessages()

  return (
    <>
      <div className="flex flex-col gap-2">
        <h4 className="text-sm font-medium text-muted-foreground">{t.story.goal}</h4>
        <div className="flex items-baseline justify-between gap-3">
          <p>{text}</p>
          <p className="shrink-0 font-score text-lg font-bold tabular-nums">
            {formatNumber(progress)}/{formatNumber(goal)}
          </p>
        </div>
        <ProgressBar progress={progress} goal={goal} />
      </div>
      <div className="flex flex-col gap-1">
        <h4 className="text-sm font-medium text-muted-foreground">{t.story.reward}</h4>
        <p className="font-semibold text-gold">{t.quests.coins(coins)}</p>
        {children}
      </div>
    </>
  )
}
