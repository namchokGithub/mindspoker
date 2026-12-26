import { Compass, Dices, FlaskConical, type LucideIcon } from 'lucide-react'

import { classIds, type ClassId } from '@/content/classes'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'

const classIcons: Record<ClassId, LucideIcon> = {
  wanderer: Compass,
  gambler: Dices,
  alchemist: FlaskConical,
}

interface ClassPickerProps {
  value: ClassId
  /** The time is that of the click, to ignore double taps. */
  onChange: (id: ClassId, time: number) => void
}

export function ClassPicker({ value, onChange }: ClassPickerProps) {
  const t = useMessages()

  return (
    <section aria-labelledby="class-text" className="flex flex-col gap-2">
      <p id="class-text" className="text-center">
        {t.menu.chooseClass}
      </p>
      <div className="grid grid-cols-3 gap-2">
        {classIds.map((id) => {
          const Icon = classIcons[id]
          return (
            <button
              key={id}
              type="button"
              aria-pressed={id === value}
              onClick={(event) => onChange(id, event.timeStamp)}
              className={cn(
                'flex min-h-14 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border bg-card text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring',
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
    </section>
  )
}
