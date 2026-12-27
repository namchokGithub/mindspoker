import {
  Brain,
  Coins,
  Compass,
  Dices,
  Drama,
  FlaskConical,
  Lock,
  type LucideIcon,
} from 'lucide-react'
import { Link } from 'react-router'

import { classIds, type ClassId } from '@/content/classes'
import { isClassUnlocked } from '@/content/quests'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'
import { useRecordsStore } from '@/stores/records-store'

const classIcons: Record<ClassId, LucideIcon> = {
  wanderer: Compass,
  gambler: Dices,
  alchemist: FlaskConical,
  strategist: Brain,
  merchant: Coins,
  trickster: Drama,
}

interface ClassPickerProps {
  value: ClassId
  onChange: (id: ClassId) => void
  /** True for the second tap of a double tap on the button that opened this list. */
  isDoubleTap: (time: number) => boolean
}

export function ClassPicker({ value, onChange, isDoubleTap }: ClassPickerProps) {
  const t = useMessages()
  const records = useRecordsStore()
  const unlockedIds = classIds.filter((id) => isClassUnlocked(id, records))

  return (
    <section aria-labelledby="class-text" className="flex flex-col gap-2">
      <p id="class-text" className="text-center">
        {t.menu.chooseClass}
      </p>
      <div className="grid grid-cols-3 gap-2">
        {classIds.map((id) => {
          const isUnlocked = unlockedIds.includes(id)
          const Icon = isUnlocked ? classIcons[id] : Lock
          return (
            <button
              key={id}
              type="button"
              aria-pressed={id === value}
              aria-label={isUnlocked ? undefined : t.menu.lockedClass(t.classNames[id])}
              disabled={!isUnlocked}
              onClick={(event) => {
                if (!isDoubleTap(event.timeStamp)) onChange(id)
              }}
              className={cn(
                'flex min-h-14 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border bg-card text-sm font-medium outline-none transition-colors hover:border-primary/60 hover:bg-muted/60 active:scale-[0.98] focus-visible:ring-3 focus-visible:ring-ring disabled:cursor-not-allowed disabled:border-dashed disabled:text-muted-foreground disabled:hover:border-border disabled:hover:bg-card disabled:active:scale-100 motion-reduce:transition-none',
                id === value && 'border-primary text-primary ring-2 ring-primary',
              )}
            >
              <Icon aria-hidden className="size-5" />
              {t.classNames[id]}
            </button>
          )
        })}
      </div>
      {/* Every rule takes up the same space, so choosing a class does not move the buttons below. */}
      <div aria-live="polite" className="grid text-center text-sm text-muted-foreground">
        {classIds.map((id) => (
          <p key={id} className={cn('col-start-1 row-start-1', id !== value && 'invisible')}>
            {t.classRules[id]}
          </p>
        ))}
      </div>
      {unlockedIds.length < classIds.length && (
        <Link
          to="/quests"
          onClick={(event) => {
            if (isDoubleTap(event.timeStamp)) event.preventDefault()
          }}
          className="flex min-h-11 items-center justify-center rounded-lg text-center text-sm text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring"
        >
          {t.menu.unlockClasses}
        </Link>
      )}
    </section>
  )
}
