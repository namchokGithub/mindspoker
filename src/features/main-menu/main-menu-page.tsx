import { CircleCheck, Play, RotateCcw, Settings, Trophy } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'

import { Button } from '@/components/ui/button'
import { challengeIds, createChallengeConfig, type ChallengeId } from '@/content/challenges'
import { difficulties, type Difficulty } from '@/content/game-config'
import { applyAction } from '@/engine'
import { AnimatedLogo } from '@/features/main-menu/animated-logo'
import { useMessages } from '@/i18n/use-messages'
import { formatNumber } from '@/lib/format-number'
import { version } from '@/lib/version'
import { useGameStore } from '@/stores/game-store'
import { useRecordsStore } from '@/stores/records-store'
import { useSettingsStore } from '@/stores/settings-store'

/** Long enough to ignore the second tap of a double tap. */
const DOUBLE_TAP_MS = 400

export function MainMenuPage() {
  const t = useMessages()
  const navigate = useNavigate()
  const game = useGameStore((state) => state.game)
  const startRun = useGameStore((state) => state.startRun)
  const [choosing, setChoosing] = useState<'difficulty' | 'challenge' | null>(null)
  const [openedAt, setOpenedAt] = useState(0)

  const bestRounds = useRecordsStore((state) => state.bestRounds)
  const completedChallenges = useRecordsStore((state) => state.completedChallenges)
  const records = (Object.keys(difficulties) as Difficulty[]).filter((id) => bestRounds[id] > 0)

  const canContinue =
    game?.status === 'playing' ||
    game?.status === 'roundWon' ||
    // A won run can go on in endless mode.
    (game !== null && applyAction(game, { type: 'continueRun' }).ok)
  const openChoices = (choices: 'difficulty' | 'challenge', time: number) => {
    setOpenedAt(time)
    setChoosing(choices)
  }
  // A double tap on a menu button must not also choose from the list it opens.
  const startDifficulty = (difficulty: Difficulty, time: number) => {
    if (time - openedAt < DOUBLE_TAP_MS) return
    useSettingsStore.getState().update({ difficulty })
    startRun()
    void navigate('/play')
  }
  const startChallenge = (id: ChallengeId, time: number) => {
    if (time - openedAt < DOUBLE_TAP_MS) return
    startRun({ config: createChallengeConfig(id) })
    void navigate('/play')
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-10 p-6">
      <div className="flex flex-col items-center gap-4">
        <AnimatedLogo className="size-40 sm:size-56" />
        <h1 className="text-4xl font-bold text-primary sm:text-6xl">MindsPoker</h1>
      </div>

      {choosing ? (
        <div
          role="group"
          aria-labelledby="choose-text"
          className="flex w-full max-w-xs flex-col gap-3"
        >
          <p id="choose-text" className="text-center">
            {choosing === 'difficulty' ? t.menu.chooseDifficulty : t.menu.chooseChallenge}
            {canContinue && ` ${t.menu.runWillBeLost}`}
          </p>
          {choosing === 'difficulty'
            ? (Object.keys(difficulties) as Difficulty[]).map((id) => (
                <Button
                  key={id}
                  variant="secondary"
                  className="h-14 flex-col gap-0"
                  onClick={(event) => startDifficulty(id, event.timeStamp)}
                >
                  <span className="text-base">{t.difficultyNames[id]}</span>
                  <span className="text-xs">
                    {t.menu.targets(
                      formatNumber(difficulties[id].targetScores[0]),
                      formatNumber(difficulties[id].targetScores.at(-1)!),
                    )}
                  </span>
                </Button>
              ))
            : challengeIds.map((id) => (
                <Button
                  key={id}
                  variant="secondary"
                  className="h-14 flex-col gap-0"
                  onClick={(event) => startChallenge(id, event.timeStamp)}
                >
                  <span className="flex items-center gap-1.5 text-base">
                    {t.challengeNames[id]}
                    {completedChallenges.includes(id) && (
                      <>
                        <CircleCheck aria-hidden className="text-primary" />
                        <span className="sr-only">{t.menu.completed}</span>
                      </>
                    )}
                  </span>
                  <span className="text-xs">{t.challengeRules[id]}</span>
                </Button>
              ))}
          <Button autoFocus variant="outline" className="h-12" onClick={() => setChoosing(null)}>
            {canContinue ? t.menu.keepRun : t.menu.back}
          </Button>
        </div>
      ) : (
        <nav aria-label={t.menu.label} className="flex w-full max-w-xs flex-col gap-3">
          {canContinue && (
            <Button asChild className="h-12 text-base">
              <Link to="/play">
                <Play />
                {t.menu.continueRun(game.round)}
              </Link>
            </Button>
          )}
          <Button
            variant={canContinue ? 'outline' : 'default'}
            className="h-12 text-base"
            onClick={(event) => openChoices('difficulty', event.timeStamp)}
          >
            {canContinue ? <RotateCcw /> : <Play />}
            {t.menu.newRun}
          </Button>
          <Button
            variant="outline"
            className="h-12 text-base"
            onClick={(event) => openChoices('challenge', event.timeStamp)}
          >
            <Trophy />
            {t.menu.challenges}
          </Button>
          <Button asChild variant="outline" className="h-12 text-base">
            <Link to="/settings">
              <Settings />
              {t.menu.settings}
            </Link>
          </Button>
          {records.length > 0 && (
            <p className="text-center text-sm text-muted-foreground">
              {t.menu.mostRoundsWon}:{' '}
              {records.map((id) => `${t.difficultyNames[id]} ${bestRounds[id]}`).join(', ')}
            </p>
          )}
        </nav>
      )}

      <p className="text-xs text-muted-foreground">{t.version(version)}</p>
    </main>
  )
}
