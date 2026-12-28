import { Dialog as DialogPrimitive } from 'radix-ui'
import { useLayoutEffect, useRef, useState, type RefObject } from 'react'

import { Button } from '@/components/ui/button'
import { tutorialSteps } from '@/content/tutorial'
import type { GameConfig } from '@/engine'
import { IGNORE_CLICKS_MS } from '@/features/gameplay/stage-overlay'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'

interface TutorialProps {
  config: GameConfig
  stageRef: RefObject<HTMLElement | null>
  onFinish: () => void
  /** Takes the focus when the stage is free again. */
  onClosed: () => void
}

/**
 * Explains one zone of the stage at a time. The light and the card are in the grid of the stage, so
 * they follow every layout without measuring, and they move nothing.
 */
export function Tutorial({ config, stageRef, onFinish, onClosed }: TutorialProps) {
  const t = useMessages()
  const [stage, setStage] = useState<HTMLElement | null>(null)
  useLayoutEffect(() => setStage(stageRef.current), [stageRef])

  const openedAt = useRef(Infinity)
  const [index, setIndex] = useState(0)
  const nextRef = useRef<HTMLButtonElement>(null)
  const { id, zone } = tutorialSteps[index]
  const isLast = index === tutorialSteps.length - 1

  const goTo = (nextIndex: number) => {
    setIndex(nextIndex)
    // The back button goes away on the first step.
    nextRef.current?.focus()
  }

  if (!stage) return null

  return (
    <DialogPrimitive.Root open onOpenChange={onFinish}>
      <DialogPrimitive.Portal container={stage}>
        {/* The shadow darkens everything around the zone. The stage cuts it off at its edges. */}
        <DialogPrimitive.Overlay
          className="z-50 animate-in rounded-lg shadow-[0_0_0_100vmax_color-mix(in_oklch,var(--background)_78%,transparent)] fade-in-0 motion-reduce:animate-none"
          style={{ gridArea: zone }}
        >
          <div
            key={id}
            className="size-full animate-in rounded-lg shadow-[0_0_0_2px_var(--gold),0_0_1.25rem_0.25rem_color-mix(in_oklch,var(--gold)_45%,transparent)] duration-200 fade-in-0 motion-reduce:animate-none"
          />
        </DialogPrimitive.Overlay>
        <DialogPrimitive.Content
          data-slot="dialog-content"
          className={cn(
            'z-50 grid w-full max-w-[26rem] animate-in gap-x-3 gap-y-2 justify-self-center rounded-xl panel-royal p-4 text-sm text-popover-foreground outline-none fade-in-0 motion-reduce:animate-none phone-landscape:gap-y-1 phone-landscape:p-3',
            zone === 'table'
              ? // Phones held sideways have little room below the table, so the card is a flat bar there.
                'col-span-full row-[modifiers-start/actions-end] self-center phone-landscape:row-[hand] phone-landscape:max-w-none phone-landscape:grid-cols-[minmax(0,1fr)_auto] phone-landscape:self-end phone-landscape:py-1.5'
              : 'col-[table] row-[status-start/modifiers-end] self-center phone-landscape:row-[status-start/table-end]',
          )}
          onClickCapture={(event) => {
            // The rest of a rapid tap on the menu must not skip the tutorial.
            if (event.timeStamp - openedAt.current < IGNORE_CLICKS_MS) event.stopPropagation()
          }}
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            openedAt.current = performance.now()
            nextRef.current?.focus()
          }}
          onInteractOutside={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            onClosed()
          }}
        >
          <div aria-live="polite">
            <div
              key={id}
              className="flex animate-in flex-col gap-2 duration-200 fade-in-0 motion-reduce:animate-none phone-landscape:gap-1"
            >
              <div className="flex items-center gap-3">
                <img
                  src={`${import.meta.env.BASE_URL}images/mindspoker-128x128.png`}
                  alt=""
                  className="size-11 shrink-0 phone-landscape:size-9"
                />
                <div className="flex min-w-0 flex-col gap-0.5">
                  <Progress step={index + 1} />
                  <DialogPrimitive.Title className="font-heading text-base leading-tight font-semibold">
                    {t.tutorial.steps[id].title}
                  </DialogPrimitive.Title>
                </div>
              </div>
              <DialogPrimitive.Description className="leading-snug text-balance text-muted-foreground phone-landscape:text-xs phone-landscape:leading-snug">
                {t.tutorial.steps[id].text(config)}
              </DialogPrimitive.Description>
            </div>
          </div>
          <div className="flex items-center gap-2 self-end">
            <Button variant="ghost" className="mr-auto h-11 min-w-11 px-3" onClick={onFinish}>
              {t.tutorial.skip}
            </Button>
            <Button
              variant="outline"
              className={cn('h-11 min-w-11 px-3', index === 0 && 'invisible')}
              onClick={() => goTo(index - 1)}
            >
              {t.tutorial.back}
            </Button>
            <Button
              ref={nextRef}
              className="h-11 min-w-24 px-3"
              onClick={() => (isLast ? onFinish() : goTo(index + 1))}
            >
              {isLast ? t.tutorial.start : t.tutorial.next}
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

function Progress({ step }: { step: number }) {
  const t = useMessages()

  return (
    <p className="flex items-center gap-2 text-xs leading-none text-gold tabular-nums">
      <span className="sr-only">{t.tutorial.progress(step, tutorialSteps.length)}</span>
      <span aria-hidden>
        {step}/{tutorialSteps.length}
      </span>
      <span aria-hidden className="flex gap-1.5">
        {tutorialSteps.map(({ id }, index) => (
          <span
            key={id}
            className={cn('size-1.5 rotate-45 border border-gold', index < step && 'bg-gold')}
          />
        ))}
      </span>
    </p>
  )
}
