import { Play, Square } from 'lucide-react'

import { sequences, type Sequence } from '@/features/audio-playground/sequences'
import { getSoundLabel } from '@/features/audio-playground/sound-labels'
import type { RunningSequence } from '@/features/audio-playground/use-sequence'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'

interface SequencePanelProps {
  running: RunningSequence | null
  onStart: (sequence: Sequence) => void
  onStop: () => void
}

export function SequencePanel({ running, onStart, onStop }: SequencePanelProps) {
  const t = useMessages()

  return (
    <section aria-label="ลองในเกม" className="flex flex-col gap-2 rounded-xl panel p-4">
      <h2 className="font-semibold">ลองในเกม</h2>
      <p className="text-sm text-muted-foreground">ฟังหลายเสียงต่อกันตามจังหวะจริงของเกม โดยใช้ค่าที่แก้ไว้</p>
      <ul className="flex flex-col gap-1.5">
        {sequences.map((sequence) => {
          const isRunning = running?.id === sequence.id
          return (
            <li key={sequence.id}>
              <button
                type="button"
                data-sequence={sequence.id}
                aria-pressed={isRunning}
                className={cn(
                  'flex min-h-13 w-full cursor-pointer items-center gap-3 rounded-lg border border-border bg-background/40 px-3 py-2 text-left transition-colors outline-none hover:border-gold/60 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none',
                  isRunning && 'border-gold bg-accent',
                )}
                onClick={() => (isRunning ? onStop() : onStart(sequence))}
              >
                <span className="text-gold">
                  {isRunning ? (
                    <Square aria-hidden className="size-4 fill-current" />
                  ) : (
                    <Play aria-hidden className="size-4 fill-current" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-2 leading-snug">
                    <span className="shrink-0 font-medium">{sequence.label}</span>
                    {isRunning && running.soundId && (
                      <span className="truncate text-xs text-gold">
                        {getSoundLabel(running.soundId, t)}
                      </span>
                    )}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {sequence.description}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
