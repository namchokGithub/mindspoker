import { useEffect, useRef, type ComponentType, type ReactNode } from 'react'

import { CelebrationLayer, type Celebration } from '@/components/scene/celebration-layer'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import type { GameAction, GameState } from '@/engine'
import type { QuestResults } from '@/features/gameplay/quest-notice'
import { RewardPicker } from '@/features/gameplay/reward-picker'
import { RunLostOverlay, RunWonOverlay } from '@/features/gameplay/run-result'
import { ShopOverlay } from '@/features/gameplay/shop-overlay'
import type { StagePhase } from '@/features/gameplay/stage-phase'
import { VictoryOverlay } from '@/features/gameplay/victory-overlay'
import { cn } from '@/lib/utils'

export interface OverlayProps {
  game: GameState
  questResults: QuestResults | null
  onAction: (action: GameAction) => void
  /** Leaves the result of a won round. */
  onContinue: () => void
  onNewRun: () => void
  onReplay: () => void
}

const bodyPadding =
  'pt-[max(0.5rem,env(safe-area-inset-top))] pr-[max(0.5rem,env(safe-area-inset-right))] pb-[max(0.5rem,env(safe-area-inset-bottom))] pl-[max(0.5rem,env(safe-area-inset-left))]'

const sizes = {
  /** As high as its content. */
  dialog: { dialog: '', body: 'max-h-[calc(100svh-1rem)] gap-4 p-5' },
  /**
   * Covers the screen, except in the wide layout. There, it has a fixed height, so buying something
   * does not move it.
   */
  window: {
    dialog:
      'below-wide:inset-0 below-wide:translate-0 below-wide:rounded-none below-wide:border-0 below-wide:bg-background/92 below-wide:bg-none below-wide:shadow-none max-w-none sm:max-w-none wide:h-[min(43rem,100svh-2rem)] wide:max-w-[min(64rem,100vw-2rem)]',
    body: cn('h-full sm:gap-4 wide:p-6', bodyPadding),
  },
  full: {
    dialog: 'inset-0 max-w-none translate-0 rounded-none border-0 shadow-none sm:max-w-none',
    body: cn('mx-auto h-full max-w-6xl justify-center sm:gap-4', bodyPadding),
  },
}

interface Overlay {
  Content: ComponentType<OverlayProps>
  size: keyof typeof sizes
  className?: string
}

/** The other phases show the stage alone. */
const overlays: Partial<Record<StagePhase, Overlay>> = {
  victory: { Content: VictoryOverlay, size: 'dialog', className: 'sm:max-w-md' },
  reward: { Content: RewardPicker, size: 'dialog', className: 'sm:max-w-2xl' },
  shop: { Content: ShopOverlay, size: 'window' },
  runWon: {
    Content: RunWonOverlay,
    size: 'full',
    className: 'bg-background/30 bg-radial from-felt/85 to-transparent',
  },
  runLost: { Content: RunLostOverlay, size: 'dialog', className: 'sm:max-w-xl' },
}

interface StageOverlayProps extends OverlayProps {
  phase: StagePhase
  /** Undefined when the win was seen before, such as after a reload. */
  celebration: Celebration | undefined
  /** Takes the focus when the stage is free again. */
  onClosed: () => void
}

/**
 * Shows results, rewards, and the shop above the stage. One dialog stays open between the phases,
 * so the stage does not flash. It closes only by a choice, because the engine waits for one.
 */
export function StageOverlay({ phase, celebration, onClosed, ...props }: StageOverlayProps) {
  const overlay = overlays[phase]
  if (!overlay) return null
  const { Content, size, className } = overlay

  return (
    <Dialog open>
      <DialogContent
        showCloseButton={false}
        backdrop={celebration && <CelebrationLayer celebration={celebration} />}
        className={cn('block p-0', sizes[size].dialog, className)}
        onEscapeKeyDown={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          onClosed()
        }}
      >
        <OverlayBody key={phase} className={sizes[size].body}>
          <Content {...props} />
        </OverlayBody>
      </DialogContent>
    </Dialog>
  )
}

/** Long enough to ignore the rest of a rapid tap on the screen before. */
export const IGNORE_CLICKS_MS = 400

/** Mounted again for each phase, so no overlay can be confirmed by a tap that was meant for another. */
function OverlayBody({ className, children }: { className: string; children: ReactNode }) {
  const openedAt = useRef(Infinity)
  useEffect(() => {
    openedAt.current = performance.now()
  }, [])

  return (
    <div
      className={cn(
        'flex animate-in select-none flex-col gap-2 fade-in-0 motion-reduce:animate-none',
        className,
      )}
      onClickCapture={(event) => {
        if (performance.now() - openedAt.current >= IGNORE_CLICKS_MS) return
        event.preventDefault()
        event.stopPropagation()
      }}
    >
      {children}
    </div>
  )
}
