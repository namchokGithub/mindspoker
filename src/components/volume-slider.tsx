import { useId } from 'react'

import { cn } from '@/lib/utils'

interface VolumeSliderProps {
  label: string
  /** From 0 to 1. */
  value: number
  disabled?: boolean
  /** On one line, where there is room for it. */
  isInline?: boolean
  onChange: (value: number) => void
}

export function VolumeSlider({
  label,
  value,
  disabled,
  isInline = false,
  onChange,
}: VolumeSliderProps) {
  const id = useId()
  const percent = `${Math.round(value * 100)}%`

  return (
    <div className={cn('min-w-0 items-center gap-3', isInline && 'lg:flex')}>
      <div className={cn('flex justify-between gap-2 text-sm', isInline && 'lg:contents')}>
        <label htmlFor={id}>{label}</label>
        <span
          className={cn(
            'text-muted-foreground tabular-nums',
            isInline && 'lg:order-last lg:w-10 lg:text-right',
          )}
        >
          {percent}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={value}
        disabled={disabled}
        aria-valuetext={percent}
        className="block h-11 w-full min-w-0 cursor-pointer rounded-md accent-gold outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
        onChange={({ target }) => onChange(target.valueAsNumber)}
      />
    </div>
  )
}
