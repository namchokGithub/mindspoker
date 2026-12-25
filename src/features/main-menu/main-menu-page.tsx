import { Play, RotateCcw, Settings } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'

import { Button } from '@/components/ui/button'
import { difficulties, type Difficulty } from '@/content/game-config'
import { applyAction } from '@/engine'
import { AnimatedLogo } from '@/features/main-menu/animated-logo'
import { version } from '@/lib/version'
import { useGameStore } from '@/stores/game-store'
import { useRecordsStore } from '@/stores/records-store'
import { useSettingsStore } from '@/stores/settings-store'

/** Long enough to ignore the second tap of a double tap. */
const DOUBLE_TAP_MS = 400

export function MainMenuPage() {
  const navigate = useNavigate()
  const game = useGameStore((state) => state.game)
  const startRun = useGameStore((state) => state.startRun)
  const [isChoosing, setIsChoosing] = useState(false)
  const openedAt = useRef(0)

  const bestRounds = useRecordsStore((state) => state.bestRounds)
  const records = (Object.keys(difficulties) as Difficulty[]).filter((id) => bestRounds[id] > 0)

  const canContinue =
    game?.status === 'playing' ||
    game?.status === 'roundWon' ||
    // A won run can go on in endless mode.
    (game !== null && applyAction(game, { type: 'continueRun' }).ok)
  const startNewRun = (difficulty: Difficulty, time: number) => {
    // A double tap on New run must not also choose a difficulty.
    if (time - openedAt.current < DOUBLE_TAP_MS) return
    useSettingsStore.getState().update({ difficulty })
    startRun()
    void navigate('/play')
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-10 p-6">
      <div className="flex flex-col items-center gap-4">
        <AnimatedLogo className="size-40 sm:size-56" />
        <h1 className="text-4xl font-bold text-primary sm:text-6xl">MindsPoker</h1>
      </div>

      {isChoosing ? (
        <div
          role="group"
          aria-labelledby="difficulty-text"
          className="flex w-full max-w-xs flex-col gap-3"
        >
          <p id="difficulty-text" className="text-center">
            Choose a difficulty.{canContinue && ' Your current run will be lost.'}
          </p>
          {Object.entries(difficulties).map(([id, { name, targetScores }]) => (
            <Button
              key={id}
              variant="secondary"
              className="h-14 flex-col gap-0"
              onClick={(event) => startNewRun(id as Difficulty, event.timeStamp)}
            >
              <span className="text-base">{name}</span>
              <span className="text-xs">
                Targets {targetScores[0]} to {targetScores.at(-1)!.toLocaleString()}
              </span>
            </Button>
          ))}
          <Button autoFocus variant="outline" className="h-12" onClick={() => setIsChoosing(false)}>
            {canContinue ? 'Keep current run' : 'Back'}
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
            onClick={(event) => {
              openedAt.current = event.timeStamp
              setIsChoosing(true)
            }}
          >
            {canContinue ? <RotateCcw /> : <Play />}
            New run
          </Button>
          <Button asChild variant="outline" className="h-12 text-base">
            <Link to="/settings">
              <Settings />
              Settings
            </Link>
          </Button>
          {records.length > 0 && (
            <p className="text-center text-sm text-muted-foreground">
              Most rounds won:{' '}
              {records.map((id) => `${difficulties[id].name} ${bestRounds[id]}`).join(', ')}
            </p>
          )}
        </nav>
      )}

      <p className="text-xs text-muted-foreground">Version {version}</p>
    </main>
  )
}
