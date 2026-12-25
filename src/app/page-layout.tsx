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
  className?: string
  children: ReactNode
}

export function PageLayout({ title, actions, className, children }: PageLayoutProps) {
  const t = useMessages()

  return (
    <div
      className={cn(
        'mx-auto flex min-h-dvh w-full max-w-5xl flex-col gap-4 p-4 sm:gap-6 sm:p-6',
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
      </header>
      <main className="flex flex-1 flex-col gap-4 sm:gap-6">{children}</main>
    </div>
  )
}
