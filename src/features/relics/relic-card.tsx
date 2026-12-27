import { Check, CircleCheck, Lock } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { chapters, isClassUnlocked } from '@/content/quests'
import { isStoryRelic, relics, worksWithClass, type RelicId } from '@/content/relics'
import type { ClassId } from '@/content/classes'
import { relicIcons } from '@/features/relics/relic-icons'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'
import { useRecordsStore } from '@/stores/records-store'

interface RelicCardProps {
  id: RelicId
  isOwned: boolean
  isUsed: boolean
  /** No slot is free. */
  isFull: boolean
  balance: number
  activeClassId: ClassId
  /** Buys a relic, or uses one that is owned. */
  onChoose: (id: RelicId, time: number) => void
}

/** One relic of the collection. A relic in use is removed in the loadout, not here. */
export function RelicCard({
  id,
  isOwned,
  isUsed,
  isFull,
  balance,
  activeClassId,
  onChoose,
}: RelicCardProps) {
  const t = useMessages()
  const records = useRecordsStore()
  const { price, classId } = relics[id]
  const name = t.relicNames[id]
  const source = classId ? t.classNames[classId] : isStoryRelic(id) && t.relics.fromStory
  const Icon = relicIcons[id]

  /** Why the relic cannot be bought or used now. */
  const getObstacle = (): string | null => {
    if (classId && !isClassUnlocked(classId, records)) {
      return t.relics.unlockFirst(t.classNames[classId])
    }
    if (!isOwned) {
      if (isStoryRelic(id)) {
        return t.relics.completeChapter(chapters.findIndex(({ relicId }) => relicId === id) + 1)
      }
      return price > balance ? t.relics.needCoins(price, price - balance) : null
    }
    if (classId && !worksWithClass(id, activeClassId)) {
      return t.relics.onlyFor(t.classNames[classId])
    }
    return isFull ? t.relics.slotsFull : null
  }
  const obstacle = getObstacle()
  const label = obstacle ?? (isOwned ? t.relics.use : t.relics.buy(price))

  return (
    <li
      className={cn(
        'flex flex-col justify-between gap-3 rounded-lg panel p-4',
        isUsed ? 'border-gold ring-1 ring-gold' : isOwned && 'border-gold/50',
      )}
    >
      <div className="flex gap-3">
        <span
          className={cn(
            'flex size-11 shrink-0 items-center justify-center rounded-lg border bg-background',
            isOwned
              ? 'border-gold/50 text-gold'
              : 'border-dashed border-input text-muted-foreground',
          )}
        >
          <Icon aria-hidden className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-sans font-semibold">{name}</h3>
            {isOwned && !isUsed && (
              <p className="flex shrink-0 items-center gap-1 text-sm font-medium text-gold">
                <Check aria-hidden className="size-4" />
                {t.relics.owned}
              </p>
            )}
          </div>
          {source && <p className="text-xs font-medium text-gold">{source}</p>}
          <p className="text-sm text-muted-foreground">{t.relicDescriptions[id]}</p>
        </div>
      </div>
      {isUsed ? (
        <p className="flex h-11 items-center justify-center gap-1.5 rounded-lg bg-background/60 text-sm font-medium text-gold select-none">
          <CircleCheck aria-hidden className="size-4" />
          {t.relics.inUse}
        </p>
      ) : (
        <Button
          variant={isOwned && !obstacle ? 'default' : 'secondary'}
          className="h-11"
          aria-label={`${name}: ${label}`}
          disabled={obstacle !== null}
          onClick={(event) => onChoose(id, event.timeStamp)}
        >
          {obstacle && !isOwned && <Lock aria-hidden />}
          {label}
        </Button>
      )}
    </li>
  )
}
