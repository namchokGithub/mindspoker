import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'

interface PageLayoutProps {
  title: string
  /** Buttons on the right of the header. They replace the visible title on narrow screens. */
  actions?: ReactNode
  /** Short text on the right of the header, next to the title. */
  status?: ReactNode
  className?: string
  children: ReactNode
}

export function PageLayout({ title, actions, status, className, children }: PageLayoutProps) {
  const t = useMessages()

  return (
    <div
      className={cn(
        'mx-auto flex min-h-dvh w-full max-w-5xl flex-col gap-4 pt-[max(1rem,env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] sm:gap-6 sm:pt-[max(1.5rem,env(safe-area-inset-top))] sm:pr-[max(1.5rem,env(safe-area-inset-right))] sm:pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pl-[max(1.5rem,env(safe-area-inset-left))]',
        className,
      )}
    >
      <header className="flex items-center gap-2">
        <Button asChild variant="ghost" size="icon" className="size-11">
          <Link to="/" aria-label={t.backToMenu}>
            <ArrowLeft />
          </Link>
        </Button>
        <h1 className={cn('text-xl font-semibold', actions && 'max-sm:sr-only')}>{title}</h1>
        {actions && <div className="ml-auto flex gap-2">{actions}</div>}
        {status && <div className="ml-auto">{status}</div>}
      </header>
      <main className="flex flex-1 flex-col gap-4 sm:gap-6">{children}</main>
    </div>
  )
}
