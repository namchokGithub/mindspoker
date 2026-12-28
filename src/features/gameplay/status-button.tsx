import type { ReactNode } from 'react'

import {
  CompendiumDialog,
  CompendiumScroll,
  type CompendiumDialogProps,
} from '@/components/compendium/compendium-dialog'
import { cn } from '@/lib/utils'

interface StatusButtonProps extends Omit<CompendiumDialogProps, 'trigger' | 'size'> {
  /** The key number or the result. */
  detail: string
  isDimmed?: boolean
  /** At the end of the button. */
  aside?: ReactNode
  className?: string
}

/** A short line about the round. It opens the full rule, because the text here can be cut off. */
export function StatusButton({
  icon: Icon,
  title,
  detail,
  isDimmed = false,
  aside,
  className,
  description,
  children,
}: StatusButtonProps) {
  return (
    <CompendiumDialog
      icon={Icon}
      title={title}
      description={description}
      size="text"
      trigger={
        <button
          type="button"
          className={cn(
            '@container flex h-full max-w-md min-w-0 cursor-pointer items-center gap-1 rounded-lg panel px-1.5 text-left text-xs leading-tight transition-colors outline-none hover:border-gold/60 focus-visible:ring-3 focus-visible:ring-ring motion-reduce:transition-none wide:gap-2 wide:px-3 wide:text-sm wide:leading-tight',
            className,
          )}
        >
          <Icon
            aria-hidden
            className={cn(
              'hidden size-4 shrink-0 wide:size-5 @min-[13rem]:block',
              isDimmed ? 'opacity-70' : 'text-gold',
            )}
          />
          <span className="min-w-0 flex-1">
            <span className="line-clamp-1 font-semibold">{title}</span>
            <span className={cn('line-clamp-2', isDimmed ? 'text-muted-foreground' : 'text-gold')}>
              {detail}
            </span>
          </span>
          {aside}
        </button>
      }
    >
      <CompendiumScroll label={title}>{children}</CompendiumScroll>
    </CompendiumDialog>
  )
}
