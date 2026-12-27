import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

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

interface InfoDialogProps {
  label: string
  icon: LucideIcon
  title: string
  description: string
  /** Only rendered while the dialog is open. */
  children: ReactNode
}

/** A button that opens read-only information. */
export function InfoDialog({ label, icon: Icon, title, description, children }: InfoDialogProps) {
  const t = useMessages()

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-11 max-sm:px-2">
          <Icon aria-hidden className="max-sm:hidden" />
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] grid-rows-[auto_minmax(0,1fr)_auto] sm:max-w-lg"
      >
        <div className="flex flex-col gap-1">
          <DialogTitle className="text-lg">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </div>
        {/* Focusable, so the list can be scrolled with the keyboard. */}
        <div
          tabIndex={0}
          role="region"
          aria-label={title}
          className="overflow-y-auto rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring"
        >
          {children}
        </div>
        <DialogClose asChild>
          <Button variant="outline" className="h-11">
            {t.close}
          </Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  )
}
