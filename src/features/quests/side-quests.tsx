import { CircleCheck } from 'lucide-react'

import { getCompletedQuests, getProgress, quests } from '@/content/quests'
import { ProgressBar } from '@/features/quests/progress-bar'
import { useMessages } from '@/i18n/use-messages'
import { formatNumber } from '@/lib/format-number'
import { useRecordsStore } from '@/stores/records-store'

/** Open quests come first. Completed ones take less space. */
export function SideQuests() {
  const t = useMessages()
  const records = useRecordsStore()
  const completed = getCompletedQuests(records)
  const open = quests.filter((quest) => !completed.includes(quest))

  return (
    <section aria-labelledby="side-heading" className="flex flex-col gap-3">
      <h2 id="side-heading" className="text-lg font-semibold">
        {t.quests.side}
      </h2>
      {open.length > 0 && (
        <ul className="grid gap-2 md:grid-cols-2">
          {open.map((quest) => {
            const { id, goal, coins, unlocks } = quest
            const progress = getProgress(quest, records)
            return (
              <li key={id} className="flex flex-col gap-2 rounded-lg panel p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-sans font-semibold">{t.questNames[id]}</h3>
                    <p className="text-sm text-muted-foreground">{t.questDescriptions[id](goal)}</p>
                  </div>
                  <p className="shrink-0 text-sm font-medium tabular-nums">
                    {formatNumber(progress)}/{formatNumber(goal)}
                  </p>
                </div>
                <ProgressBar progress={progress} goal={goal} />
                <p className="text-sm">
                  {t.quests.reward(coins)}
                  {unlocks && (
                    <>
                      {' '}
                      <span className="font-semibold text-gold">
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
      )}
      {completed.length > 0 && (
        <ul className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
          {completed.map(({ id, goal }) => (
            <li key={id} className="flex items-start gap-2 rounded-lg panel px-3 py-2">
              <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-gold" />
              <div>
                <h3 className="font-sans text-sm font-semibold">
                  {t.questNames[id]}
                  <span className="sr-only"> ({t.quests.done})</span>
                </h3>
                <p className="text-xs text-muted-foreground">{t.questDescriptions[id](goal)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
