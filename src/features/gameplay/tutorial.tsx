import { useReducedMotionConfig } from 'motion/react'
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

type Zone = (typeof tutorialSteps)[number]['zone']

/** Right next to the lit zone in every layout, and never above it. */
const cardPlaces: Record<Zone, string> = {
  hud: 'row-[status-start/actions-end] self-start phone-landscape:row-[hud] phone-landscape:self-center phone-landscape:justify-self-start',
  hand: 'row-[header-start/modifiers-end] self-end phone-landscape:row-[status-start/table-end]',
  // Phones held sideways have little room below the table, so the card is a flat bar there.
  table:
    'col-span-full row-[modifiers-start/actions-end] self-start wide:row-[hint-start/actions-end] phone-landscape:my-0 phone-landscape:row-[hand] phone-landscape:w-full phone-landscape:max-w-none phone-landscape:grid-cols-[minmax(0,1fr)_auto] phone-landscape:self-end phone-landscape:py-1.5',
  actions:
    'row-[header-start/hand-end] self-end phone-landscape:row-[actions] phone-landscape:self-center phone-landscape:justify-self-end',
  // In the wide layout, the buttons are on the right.
  header:
    'row-[hud-start/actions-end] self-start wide:justify-self-end phone-landscape:row-[status-start/actions-end] phone-landscape:justify-self-start',
}

const MOVE = { duration: 350, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }

/** The size changes too, instead of a scale, because a scale would distort the edge and the shadow. */
function moveLight(light: HTMLElement, from: DOMRect) {
  const to = light.getBoundingClientRect()
  light.animate(
    [
      {
        left: `${from.left - to.left}px`,
        top: `${from.top - to.top}px`,
        width: `${from.width}px`,
        height: `${from.height}px`,
      },
      { left: '0px', top: '0px', width: `${to.width}px`, height: `${to.height}px` },
    ],
    MOVE,
  )
}

function moveCard(card: HTMLElement, from: DOMRect) {
  const to = card.getBoundingClientRect()
  const x = from.left + from.width / 2 - (to.left + to.width / 2)
  const y = from.top + from.height / 2 - (to.top + to.height / 2)
  card.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], MOVE)
}

/**
 * Explains one zone of the stage at a time. The light and the card are in the grid of the stage, so
 * they follow every layout, and they move nothing else. Between the steps, both glide to the next
 * zone.
 */
export function Tutorial({ config, stageRef, onFinish, onClosed }: TutorialProps) {
  const t = useMessages()
  const [stage, setStage] = useState<HTMLElement | null>(null)
  useLayoutEffect(() => setStage(stageRef.current), [stageRef])

  const openedAt = useRef(Infinity)
  const [index, setIndex] = useState(0)
  const nextRef = useRef<HTMLButtonElement>(null)
  const lightRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  /** Where the light and the card were when the step changed. */
  const placesRef = useRef<{ light: DOMRect; card: DOMRect }>(null)
  const isInstant = useReducedMotionConfig() === true
  const { id, zone } = tutorialSteps[index]
  const isLast = index === tutorialSteps.length - 1

  useLayoutEffect(() => {
    const places = placesRef.current
    placesRef.current = null
    const light = lightRef.current
    const card = cardRef.current
    if (!places || !light || !card) return
    // A rapid tap can change the step during a move.
    for (const element of [light, card])
      element.getAnimations().forEach((animation) => animation.cancel())
    moveLight(light, places.light)
    moveCard(card, places.card)
  }, [index])

  const goTo = (nextIndex: number) => {
    if (!isInstant && lightRef.current && cardRef.current) {
      placesRef.current = {
        light: lightRef.current.getBoundingClientRect(),
        card: cardRef.current.getBoundingClientRect(),
      }
    }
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
          className="relative z-50 animate-in fade-in-0 motion-reduce:animate-none"
          style={{ gridArea: zone }}
        >
          <div
            ref={lightRef}
            className="absolute top-0 left-0 size-full rounded-lg shadow-[0_0_0_2px_var(--gold),0_0_1.25rem_0.25rem_color-mix(in_oklch,var(--gold)_45%,transparent),0_0_0_100vmax_color-mix(in_oklch,var(--background)_78%,transparent)]"
          />
        </DialogPrimitive.Overlay>
        <DialogPrimitive.Content
          ref={cardRef}
          data-slot="dialog-content"
          className={cn(
            'z-50 col-[table] my-2 grid w-full max-w-[26rem] animate-in gap-x-3 gap-y-2 justify-self-center rounded-xl panel-royal p-4 text-sm text-popover-foreground outline-none fade-in-0 motion-reduce:animate-none phone-landscape:w-[calc(100%-1rem)] phone-landscape:gap-y-1 phone-landscape:p-3',
            cardPlaces[zone],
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
