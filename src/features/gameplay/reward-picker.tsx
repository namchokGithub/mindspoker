import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { getModifier } from '@/content/modifiers'
import { cn } from '@/lib/utils'

interface RewardPickerProps {
  options: string[]
  /** Null skips the reward. */
  onChoose: (definitionId: string | null) => void
}

/** Selecting and confirming are separate, so a rapid tap cannot take a reward by accident. */
export function RewardPicker({ options, onChoose }: RewardPickerProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => headingRef.current?.focus(), [])

  return (
    <section aria-labelledby="reward-heading" className="flex flex-col items-center gap-3">
      <h2 id="reward-heading" ref={headingRef} tabIndex={-1} className="font-semibold outline-none">
        Choose a modifier
      </h2>
      <div className="grid w-full gap-2 sm:grid-cols-3">
        {options.map((id) => {
          const { name, description } = getModifier(id)
          return (
            <button
              key={id}
              type="button"
              aria-pressed={id === selectedId}
              onClick={() => setSelectedId(id)}
              className={cn(
                'min-h-11 cursor-pointer rounded-lg border bg-card p-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring',
                id === selectedId && 'border-primary ring-2 ring-primary',
              )}
            >
              <span className="block font-medium">{name}</span>
              <span className="block text-sm text-muted-foreground">{description}</span>
            </button>
          )
        })}
      </div>
      <div className="grid w-full max-w-md grid-cols-2 gap-2">
        <Button
          className="h-11"
          disabled={selectedId === null}
          onClick={() => onChoose(selectedId)}
        >
          {selectedId === null ? 'Select one' : 'Take modifier'}
        </Button>
        <Button variant="outline" className="h-11" onClick={() => onChoose(null)}>
          Skip
        </Button>
      </div>
    </section>
  )
}
