import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'

interface PageLayoutProps {
  title: string
  children: ReactNode
}

export function PageLayout({ title, children }: PageLayoutProps) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col gap-6 p-4 sm:p-6">
      <header className="flex items-center gap-2">
        <Button asChild variant="ghost" size="icon" className="size-11">
          <Link to="/" aria-label="Back to main menu">
            <ArrowLeft />
          </Link>
        </Button>
        <h1 className="text-xl font-semibold">{title}</h1>
      </header>
      <main className="flex flex-1 flex-col gap-6">{children}</main>
    </div>
  )
}
