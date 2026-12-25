import { Play, RotateCcw, Settings, Store } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'

import { Button } from '@/components/ui/button'
import { useGameStore } from '@/stores/game-store'

export function MainMenuPage() {
  const navigate = useNavigate()
  const game = useGameStore((state) => state.game)
  const startRun = useGameStore((state) => state.startRun)
  const [isConfirming, setIsConfirming] = useState(false)

  const canContinue = game?.status === 'playing' || game?.status === 'roundWon'
  const startNewRun = () => {
    startRun()
    void navigate('/play')
  }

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
        <h1 className="text-4xl font-bold text-primary sm:text-6xl">MindsPoker</h1>
      </div>

      {isConfirming ? (
        <div
          role="group"
          aria-labelledby="confirm-text"
          className="flex w-full max-w-xs flex-col gap-3"
        >
          <p id="confirm-text" className="text-center">
            Start a new run? Your current run will be lost.
          </p>
          <Button
            autoFocus
            variant="outline"
            className="h-12"
            onClick={() => setIsConfirming(false)}
          >
            Keep current run
          </Button>
          <Button variant="secondary" className="h-12" onClick={startNewRun}>
            Start new run
          </Button>
        </div>
      ) : (
        <nav aria-label="Main menu" className="flex w-full max-w-xs flex-col gap-3">
          {canContinue && (
            <Button asChild className="h-12 text-base">
              <Link to="/play">
                <Play />
                Continue (round {game.round})
              </Link>
            </Button>
          )}
          <Button
            variant={canContinue ? 'outline' : 'default'}
            className="h-12 text-base"
            onClick={() => (canContinue ? setIsConfirming(true) : startNewRun())}
          >
            {canContinue ? <RotateCcw /> : <Play />}
            New run
          </Button>
          <Button asChild variant="outline" className="h-12 text-base">
            <Link to="/shop">
              <Store />
              Shop
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-12 text-base">
            <Link to="/settings">
              <Settings />
              Settings
            </Link>
          </Button>
        </nav>
      )}
    </main>
  )
}
