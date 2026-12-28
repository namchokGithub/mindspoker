import { X, type LucideIcon } from 'lucide-react'
import type { ReactNode, Ref } from 'react'

import { LILY_LINES_PATH } from '@/components/cards/card-shapes'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'

/**
 * The size for each kind of data. All but a short text have a fixed height where their content can
 * change, so the window never moves while it is used.
 */
const sizes = {
  text: 'sm:max-w-lg',
  history: 'max-sm:h-[92dvh] sm:h-[44rem] sm:max-w-2xl',
  guide: 'max-sm:h-[92dvh] sm:max-w-[60rem]',
  deck: 'max-sm:h-[92dvh] sm:h-[56rem] sm:max-w-[68rem]',
}

export interface CompendiumDialogProps {
  /** The button that opens the window. */
  trigger: ReactNode
  icon: LucideIcon
  title: string
  description: string
  size: keyof typeof sizes
  /** One `CompendiumScroll`, and parts around it that stay in place. Only rendered while open. */
  children: ReactNode
}

/**
 * The book window for everything that can be looked up during a run. It is a layer above the page,
 * so it moves nothing there. On narrow screens, it slides up from the bottom edge.
 */
export function CompendiumDialog({
  trigger,
  icon: Icon,
  title,
  description,
  size,
  children,
}: CompendiumDialogProps) {
  const t = useMessages()

  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className={cn(
          'flex flex-col gap-0 p-1.5 ease-out data-open:duration-200',
          'max-sm:inset-x-0 max-sm:top-auto max-sm:bottom-0 max-sm:max-h-[92dvh] max-sm:max-w-none max-sm:translate-0 max-sm:rounded-b-none max-sm:pb-[max(0.375rem,env(safe-area-inset-bottom))] max-sm:data-closed:slide-out-to-bottom max-sm:data-closed:zoom-out-100 max-sm:data-open:slide-in-from-bottom max-sm:data-open:zoom-in-100',
          'sm:max-h-[calc(100dvh-2rem)] sm:w-[calc(100%-2rem)] sm:data-closed:zoom-out-97 sm:data-open:zoom-in-97 phone-landscape:max-h-[calc(100dvh-1rem)]',
          sizes[size],
        )}
      >
        <LilyCorner className="left-1.5 -scale-x-100" />
        <LilyCorner className="right-1.5" />
        <header className="grid shrink-0 grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-center gap-x-1 px-1 pt-2.5 pb-3 text-center sm:px-8 phone-landscape:py-1">
          <Icon
            aria-hidden
            className="size-5 justify-self-center text-gold max-sm:mt-4 sm:size-6"
          />
          <div className="flex flex-col gap-1.5 phone-landscape:gap-0.5">
            <DialogTitle className="text-lg leading-tight sm:text-xl sm:leading-tight">
              {title}
            </DialogTitle>
            <DialogDescription className="text-balance max-sm:text-[0.8125rem] max-sm:leading-snug phone-landscape:text-xs">
              {description}
            </DialogDescription>
          </div>
          <DialogClose asChild>
            <Button variant="ghost" className="size-11 p-0 max-sm:mt-4" aria-label={t.close}>
              <X aria-hidden className="size-5" />
            </Button>
          </DialogClose>
        </header>
        <div
          aria-hidden
          className="mx-3 h-px shrink-0 bg-linear-to-r from-transparent via-gold/60 to-transparent"
        />
        {children}
      </DialogContent>
    </Dialog>
  )
}

/** The lily of the cards, for the top right corner. */
function LilyCorner({ className }: { className: string }) {
  return (
    <svg
      aria-hidden
      viewBox="1000 90 1390 1050"
      className={cn(
        'pointer-events-none absolute top-1.5 w-18 fill-gold/75 sm:w-28 phone-landscape:w-20',
        className,
      )}
    >
      <path d={LILY_LINES_PATH} fillRule="evenodd" />
    </svg>
  )
}

interface CompendiumScrollProps {
  ref?: Ref<HTMLDivElement>
  label: string
  className?: string
  children: ReactNode
}

/** The only part of the window that scrolls. Focusable, so the keyboard can scroll it. */
export function CompendiumScroll({ ref, label, className, children }: CompendiumScrollProps) {
  return (
    <div
      ref={ref}
      tabIndex={0}
      role="region"
      aria-label={label}
      className={cn(
        'min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-lg p-3 outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset',
        className,
      )}
    >
      {children}
    </div>
  )
}
