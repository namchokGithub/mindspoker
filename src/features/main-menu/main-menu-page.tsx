import {
  BookOpen,
  CircleCheck,
  Gem,
  Play,
  ScrollText,
  RotateCcw,
  Settings,
  Trophy,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'

import { RoyalButton } from '@/components/royal-button'
import { PalaceBackdrop } from '@/components/scene/palace-backdrop'
import { Button } from '@/components/ui/button'
import { challengeIds, createChallengeConfig, type ChallengeId } from '@/content/challenges'
import { difficulties, type Difficulty } from '@/content/game-config'
import { getCompletedQuests, quests } from '@/content/quests'
import { RELIC_SLOTS } from '@/content/relics'
import { ClassPicker } from '@/features/main-menu/class-picker'
import { GameLogo } from '@/features/main-menu/game-logo'
import { GuideDialog } from '@/features/main-menu/guide-dialog'
import type { MenuState } from '@/features/main-menu/menu-state'
import { ProfileBadge } from '@/features/main-menu/profile-badge'
import { useMessages } from '@/i18n/use-messages'
import { canContinueRun } from '@/lib/can-continue-run'
import { formatBestRounds } from '@/lib/format-best-rounds'
import { formatNumber } from '@/lib/format-number'
import { cn } from '@/lib/utils'
import { version } from '@/lib/version'
import { useGameStore } from '@/stores/game-store'
import { createNextRunConfig } from '@/stores/next-run-config'
import { getActiveProfile, useProfilesStore, getUsedRelicIds } from '@/stores/profiles-store'
import { useRecordsStore } from '@/stores/records-store'
import { useSettingsStore } from '@/stores/settings-store'

/** Long enough to ignore the second tap of a double tap. */
const DOUBLE_TAP_MS = 400

export function MainMenuPage() {
  const t = useMessages()
  const navigate = useNavigate()
  const game = useGameStore((state) => state.game)
  const startRun = useGameStore((state) => state.startRun)
  const linkState = useLocation().state as MenuState | null
  const [choosing, setChoosing] = useState(linkState?.choosing ?? null)
  // A link from another page can open a list too, so the time starts with the page.
  const [openedAt, setOpenedAt] = useState(() => performance.now())

  const records = useRecordsStore()
  const { completedChallenges } = records
  const bestRoundsText = formatBestRounds(records.bestRounds, t)
  const completedChallengeCount = challengeIds.filter((id) =>
    completedChallenges.includes(id),
  ).length
  const completedQuestCount = getCompletedQuests(records).length
  const profile = useProfilesStore(getActiveProfile)

  const canContinue = canContinueRun(game)
  const openChoices = (choices: MenuState['choosing'], time: number) => {
    setOpenedAt(time)
    setChoosing(choices)
  }
  // A double tap on a menu button must not also choose from the list it opens.
  const isDoubleTap = (time: number) => time - openedAt < DOUBLE_TAP_MS
  const startDifficulty = (difficulty: Difficulty, time: number) => {
    if (isDoubleTap(time)) return
    useSettingsStore.getState().update({ difficulty })
    startRun({ config: createNextRunConfig() })
    void navigate('/play')
  }
  const startChallenge = (id: ChallengeId, time: number) => {
    if (isDoubleTap(time)) return
    startRun({ config: createChallengeConfig(id) })
    void navigate('/play')
  }

  return (
    <div className="flex min-h-dvh flex-col items-center gap-3 pt-[max(1rem,env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))]">
      <PalaceBackdrop />
      <header className="flex w-full items-center justify-between gap-3">
        {profile && <ProfileBadge profile={profile} />}
        <RoyalButton asChild tone="secondary" className="ml-auto size-12 px-0">
          <Link to="/settings" aria-label={t.menu.settings}>
            <Settings aria-hidden className="size-5 text-gold" />
          </Link>
        </RoyalButton>
      </header>

      <main className="flex w-full flex-1 flex-col items-center justify-evenly gap-4 sm:gap-6">
        <GameLogo isSmall={choosing !== null} />

        {choosing ? (
          <div
            role="group"
            aria-labelledby="choose-text"
            className={cn(
              'flex w-full max-w-md flex-col gap-3 rounded-xl panel-royal p-4 sm:p-5',
              choosing === 'difficulty' && 'sm:max-w-xl',
            )}
          >
            {choosing === 'difficulty' && profile && (
              <ClassPicker
                value={profile.classId}
                onChange={useProfilesStore.getState().setClass}
                isDoubleTap={isDoubleTap}
              />
            )}
            <p id="choose-text" className="text-center">
              {choosing === 'difficulty' ? t.menu.chooseDifficulty : t.menu.chooseChallenge}
              {choosing === 'challenge' &&
                profile &&
                (profile.classId !== 'wanderer' || getUsedRelicIds(profile).length > 0) &&
                ` ${t.menu.challengesIgnoreSetup}`}
              {canContinue && ` ${t.menu.runWillBeLost}`}
            </p>
            {/* Side by side when there is room, so everything fits on a laptop screen. */}
            <div className={cn('grid gap-3', choosing === 'difficulty' && 'sm:grid-cols-3')}>
              {choosing === 'difficulty'
                ? (Object.keys(difficulties) as Difficulty[]).map((id) => (
                    <RoyalButton
                      key={id}
                      tone="secondary"
                      className="min-h-14 flex-col gap-0 px-3 py-2"
                      onClick={(event) => startDifficulty(id, event.timeStamp)}
                    >
                      <span className="text-base">{t.difficultyNames[id]}</span>
                      <span className="text-xs">
                        {t.menu.targets(
                          formatNumber(difficulties[id].targetScores[0]),
                          formatNumber(difficulties[id].targetScores.at(-1)!),
                        )}
                      </span>
                    </RoyalButton>
                  ))
                : challengeIds.map((id) => (
                    <RoyalButton
                      key={id}
                      tone="secondary"
                      className="min-h-14 flex-col gap-0 py-2"
                      onClick={(event) => startChallenge(id, event.timeStamp)}
                    >
                      <span className="flex items-center gap-1.5 text-base">
                        {t.challengeNames[id]}
                        {completedChallenges.includes(id) && (
                          <>
                            <CircleCheck aria-hidden className="size-4 text-gold" />
                            <span className="sr-only">{t.menu.completed}</span>
                          </>
                        )}
                      </span>
                      <span className="text-xs">{t.challengeRules[id]}</span>
                    </RoyalButton>
                  ))}
            </div>
            <Button autoFocus variant="outline" className="h-12" onClick={() => setChoosing(null)}>
              {canContinue ? t.menu.keepRun : t.menu.back}
            </Button>
          </div>
        ) : (
          <nav
            aria-label={t.menu.label}
            className="flex w-full max-w-md flex-col gap-3 tall:lg:max-w-lg"
          >
            {canContinue && (
              <RoyalButton asChild className="min-h-14 text-lg">
                <Link to="/play">
                  <Play aria-hidden className="size-5 fill-current" />
                  {t.menu.continueRun(game.round)}
                </Link>
              </RoyalButton>
            )}
            <RoyalButton
              tone={canContinue ? 'secondary' : 'primary'}
              className={canContinue ? 'min-h-12' : 'min-h-14 text-lg'}
              onClick={(event) => openChoices('difficulty', event.timeStamp)}
            >
              {canContinue ? (
                <RotateCcw aria-hidden className="size-4.5 text-gold" />
              ) : (
                <Play aria-hidden className="size-5 fill-current" />
              )}
              {t.menu.newRun}
            </RoyalButton>
            <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
              <RoyalButton
                tone="secondary"
                className={tileClassName}
                onClick={(event) => openChoices('challenge', event.timeStamp)}
              >
                <TileContent
                  Icon={Trophy}
                  label={t.menu.challenges}
                  count={completedChallengeCount}
                  total={challengeIds.length}
                />
              </RoyalButton>
              <RoyalButton asChild tone="secondary" className={tileClassName}>
                <Link to="/quests">
                  <TileContent
                    Icon={ScrollText}
                    label={t.menu.quests}
                    count={completedQuestCount}
                    total={quests.length}
                  />
                </Link>
              </RoyalButton>
              <RoyalButton asChild tone="secondary" className={tileClassName}>
                <Link to="/relics">
                  <TileContent
                    Icon={Gem}
                    label={t.menu.relics}
                    count={profile ? getUsedRelicIds(profile).length : 0}
                    total={RELIC_SLOTS}
                  />
                </Link>
              </RoyalButton>
              <GuideDialog
                trigger={
                  <RoyalButton tone="secondary" className="col-span-3 min-h-12">
                    <BookOpen aria-hidden className="size-4.5 text-gold" />
                    {t.guide.button}
                  </RoyalButton>
                }
              />
            </div>
          </nav>
        )}
      </main>

      <footer className="flex flex-col items-center rounded-2xl bg-background/80 px-4 py-1.5 text-center text-xs text-muted-foreground">
        {!choosing && bestRoundsText && <p>{bestRoundsText}</p>}
        <p>{t.version(version)}</p>
      </footer>
    </div>
  )
}

const tileClassName = 'min-h-22 flex-col gap-1 px-1.5 py-3 text-sm'

interface TileContentProps {
  Icon: LucideIcon
  label: string
  count: number
  total: number
}

function TileContent({ Icon, label, count, total }: TileContentProps) {
  return (
    <>
      <Icon aria-hidden className="size-6 text-gold" />
      {label}
      <span className="text-xs font-medium text-muted-foreground tabular-nums">
        {count}/{total}
      </span>
    </>
  )
}
