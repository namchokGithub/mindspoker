import { useId, useState } from 'react'

import { roundValue } from '@/features/audio-playground/format-preset'
import { getFrequency, getSemitones } from '@/features/audio-playground/pitch'
import { cn } from '@/lib/utils'

interface SettingSliderProps {
  label: string
  value: number
  min: number
  max: number
  step: number
  unit?: string
  /** Shown next to the label, such as the name of a note. */
  note?: string
  /** For frequencies. The slider then moves in semitones. */
  isPitch?: boolean
  className?: string
  onChange: (value: number) => void
}

/** A slider with a field for exact values. */
export function SettingSlider({
  label,
  value,
  min,
  max,
  step,
  unit,
  note,
  isPitch = false,
  className,
  onChange,
}: SettingSliderProps) {
  const id = useId()
  // Keeps an unfinished number, such as "0." or nothing, while the field is used.
  const [draft, setDraft] = useState<string | null>(null)
  const toPosition = (number: number) => (isPitch ? Math.round(getSemitones(number)) : number)

  return (
    <div className={cn('min-w-0', className)}>
      <label htmlFor={id} className="block truncate text-sm leading-5 text-muted-foreground">
        {label}
        {note && <span className="ml-1.5 font-medium text-gold">{note}</span>}
      </label>
      <div className="flex items-center gap-2 text-sm">
        <input
          id={id}
          type="range"
          value={toPosition(value)}
          min={toPosition(min)}
          max={toPosition(max)}
          step={isPitch ? 1 : step}
          aria-valuetext={[roundValue(value), unit, note].filter(Boolean).join(' ')}
          className="h-11 min-w-0 flex-1 cursor-pointer rounded-md accent-gold outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          onChange={({ target }) =>
            onChange(isPitch ? getFrequency(target.valueAsNumber) : target.valueAsNumber)
          }
        />
        <input
          type="number"
          aria-label={`${label} ตัวเลข`}
          value={draft ?? roundValue(value)}
          min={min}
          max={max}
          step={isPitch ? 'any' : step}
          className="h-9 w-17 shrink-0 rounded-md border border-input bg-background/60 px-1.5 text-right tabular-nums outline-none [appearance:textfield] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:h-11 [&::-webkit-inner-spin-button]:appearance-none"
          onChange={({ target }) => {
            setDraft(target.value)
            const number = target.valueAsNumber
            if (Number.isFinite(number)) onChange(Math.min(max, Math.max(min, number)))
          }}
          onBlur={() => setDraft(null)}
        />
        {unit && (
          <span aria-hidden className="w-7 shrink-0 text-xs text-muted-foreground">
            {unit}
          </span>
        )}
      </div>
    </div>
  )
}
