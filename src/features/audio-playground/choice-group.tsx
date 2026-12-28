import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface ChoiceGroupProps<Value> {
  label: string
  choices: { value: Value; label: string }[]
  value: Value
  className?: string
  onChange: (value: Value) => void
}

/** Buttons of which one is on. */
export function ChoiceGroup<Value extends string | number>({
  label,
  choices,
  value,
  className,
  onChange,
}: ChoiceGroupProps<Value>) {
  return (
    <div role="group" aria-label={label} className={cn('flex flex-wrap gap-1.5', className)}>
      {choices.map((choice) => (
        <Button
          key={choice.value}
          variant="outline"
          className="h-11 min-w-11 px-3 aria-pressed:border-gold aria-pressed:bg-accent aria-pressed:text-gold"
          aria-pressed={choice.value === value}
          onClick={() => onChange(choice.value)}
        >
          {choice.label}
        </Button>
      ))}
    </div>
  )
}
