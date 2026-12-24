import { Play, Settings, Store } from 'lucide-react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'

const menuItems = [
  { to: '/play', label: 'Play', icon: Play },
  { to: '/shop', label: 'Shop', icon: Store },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function MainMenuPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-10 p-6">
      <div className="flex flex-col items-center gap-4">
        <img
          src="/images/mindspoker-512x512.webp"
          alt=""
          width={512}
          height={512}
          className="size-40 sm:size-56"
        />
        <h1 className="text-4xl font-bold sm:text-6xl">MindsPoker</h1>
      </div>
      <nav aria-label="Main menu" className="flex w-full max-w-xs flex-col gap-3">
        {menuItems.map(({ to, label, icon: Icon }, index) => (
          <Button
            key={to}
            asChild
            variant={index === 0 ? 'default' : 'outline'}
            className="h-12 text-base"
          >
            <Link to={to}>
              <Icon />
              {label}
            </Link>
          </Button>
        ))}
      </nav>
    </main>
  )
}
