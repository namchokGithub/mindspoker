import { CircleCheck, Gem, Pencil, ScrollText, Trash2, Trophy } from 'lucide-react'
import { useRef, useState } from 'react'

import { PageLayout } from '@/app/page-layout'
import { ClassMedallion } from '@/components/class-medallion'
import { PalaceBackdrop } from '@/components/scene/palace-backdrop'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { challengeIds } from '@/content/challenges'
import { getCompletedQuests, quests } from '@/content/quests'
import { RELIC_SLOTS } from '@/content/relics'
import { ProfileNameForm } from '@/features/profiles/profile-name-form'
import { useMessages } from '@/i18n/use-messages'
import { canContinueRun } from '@/lib/can-continue-run'
import { formatBestRounds } from '@/lib/format-best-rounds'
import { cn } from '@/lib/utils'
import { useGameStore } from '@/stores/game-store'
import {
  getUsedRelicIds,
  MAX_PROFILES,
  useProfilesStore,
  type Profile,
  type ProfileData,
} from '@/stores/profiles-store'
import { emptyRecords, useRecordsStore } from '@/stores/records-store'

/** Long enough to ignore the second tap of a double tap. */
const DOUBLE_TAP_MS = 400

export function ProfilesPage() {
  const t = useMessages()
  const { profiles, activeId, parked, create, select } = useProfilesStore()
  const game = useGameStore((state) => state.game)
  const actions = useGameStore((state) => state.actions)
  const records = useRecordsStore()
  const headingRef = useRef<HTMLHeadingElement>(null)

  // The pressed button is gone after a change, so the focus needs a new place.
  const focusHeading = () => headingRef.current?.focus({ preventScroll: true })

  return (
    <PageLayout title={t.profiles.title}>
      <PalaceBackdrop isQuiet />
      <section aria-labelledby="profile-list" className="flex flex-col gap-3">
        <h2
          id="profile-list"
          ref={headingRef}
          tabIndex={-1}
          className="text-lg font-semibold outline-none"
        >
          {t.profiles.count(profiles.length, MAX_PROFILES)}
        </h2>
        <ul className="grid gap-2 sm:gap-3 md:grid-cols-2">
          {profiles.map((profile) => (
            <ProfileItem
              key={profile.id}
              profile={profile}
              isActive={profile.id === activeId}
              data={
                profile.id === activeId
                  ? { run: game && { game, actions }, records }
                  : parked[profile.id]
              }
              onSelect={() => {
                select(profile.id)
                focusHeading()
              }}
              // Waits for the dialog to close, because it moves the focus too.
              onRemoved={() => requestAnimationFrame(focusHeading)}
            />
          ))}
          {profiles.length < MAX_PROFILES && (
            <li className="rounded-lg panel border-dashed border-input p-4">
              <ProfileNameForm
                label={t.profiles.newProfile}
                submitLabel={t.profiles.create}
                others={profiles}
                onSubmit={create}
              />
            </li>
          )}
        </ul>
        {profiles.length >= MAX_PROFILES && (
          <p className="text-center text-sm text-muted-foreground">{t.profiles.full}</p>
        )}
      </section>
    </PageLayout>
  )
}

interface ProfileItemProps {
  profile: Profile
  isActive: boolean
  /** Missing when the profile has not been played yet. */
  data: ProfileData | undefined
  onSelect: () => void
  onRemoved: () => void
}

function ProfileItem({ profile, isActive, data, onSelect, onRemoved }: ProfileItemProps) {
  const t = useMessages()
  const game = data?.run?.game ?? null
  const records = data?.records ?? emptyRecords
  const notes = [
    canContinueRun(game) && t.profiles.runInProgress(game.round),
    formatBestRounds(records.bestRounds, t),
  ].filter((note) => typeof note === 'string')
  // The same three as on the main menu.
  const stats = [
    {
      Icon: Trophy,
      label: t.menu.challenges,
      count: records.completedChallenges.length,
      total: challengeIds.length,
    },
    {
      Icon: ScrollText,
      label: t.menu.quests,
      count: getCompletedQuests(records).length,
      total: quests.length,
    },
    {
      Icon: Gem,
      label: t.menu.relics,
      count: getUsedRelicIds(profile).length,
      total: RELIC_SLOTS,
    },
  ]

  return (
    <li
      className={cn(
        'flex flex-col gap-3 rounded-lg panel p-4',
        isActive && 'border-gold ring-1 ring-gold',
      )}
    >
      <div className="flex items-center gap-3">
        <ClassMedallion classId={profile.classId} />
        <div className="min-w-0">
          <h3 className="font-sans text-lg leading-tight font-semibold wrap-anywhere">
            {profile.name}
          </h3>
          <p className="text-sm text-gold">{t.classNames[profile.classId]}</p>
        </div>
      </div>
      <dl className="grid grid-cols-3 gap-2 text-center">
        {stats.map(({ Icon, label, count, total }) => (
          <div
            key={label}
            className="flex flex-col items-center gap-0.5 rounded-lg bg-background/60 px-1 py-2"
          >
            <Icon aria-hidden className="size-5 text-gold" />
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="font-score font-bold tabular-nums">
              {count}/{total}
            </dd>
          </div>
        ))}
      </dl>
      {notes.length > 0 && (
        <ul className="text-sm text-muted-foreground">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
      <div className="mt-auto grid grid-cols-2 gap-2">
        {isActive ? (
          <p className="col-span-2 flex h-11 items-center justify-center gap-1.5 rounded-lg bg-background/60 text-sm font-medium text-gold select-none">
            <CircleCheck aria-hidden className="size-4" />
            {t.profiles.active}
          </p>
        ) : (
          <Button
            className="col-span-2 h-11"
            aria-label={t.profiles.selectProfile(profile.name)}
            onClick={onSelect}
          >
            {t.profiles.select}
          </Button>
        )}
        <RenameDialog profile={profile} />
        <DeleteDialog profile={profile} onRemoved={onRemoved} />
      </div>
    </li>
  )
}

function RenameDialog({ profile }: { profile: Profile }) {
  const t = useMessages()
  const [isOpen, setIsOpen] = useState(false)
  const { profiles, rename } = useProfilesStore()

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="h-11"
          aria-label={t.profiles.renameProfile(profile.name)}
        >
          <Pencil aria-hidden />
          {t.profiles.rename}
        </Button>
      </DialogTrigger>
      <DialogContent showCloseButton={false} aria-describedby={undefined}>
        <DialogTitle className="text-lg wrap-anywhere">
          {t.profiles.renameProfile(profile.name)}
        </DialogTitle>
        <ProfileNameForm
          label={t.profiles.newName}
          submitLabel={t.profiles.save}
          initialName={profile.name}
          others={profiles.filter(({ id }) => id !== profile.id)}
          onSubmit={(name) => {
            rename(profile.id, name)
            setIsOpen(false)
          }}
        >
          <DialogClose asChild>
            <Button variant="outline" className="h-11 flex-1">
              {t.profiles.cancel}
            </Button>
          </DialogClose>
        </ProfileNameForm>
      </DialogContent>
    </Dialog>
  )
}

function DeleteDialog({ profile, onRemoved }: { profile: Profile; onRemoved: () => void }) {
  const t = useMessages()
  const [openedAt, setOpenedAt] = useState(0)

  // A double tap on the button that opens this dialog must not also confirm it.
  const remove = (time: number) => {
    if (time - openedAt < DOUBLE_TAP_MS) return
    useProfilesStore.getState().remove(profile.id)
    onRemoved()
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="h-11"
          aria-label={t.profiles.deleteProfile(profile.name)}
          onClick={(event) => setOpenedAt(event.timeStamp)}
        >
          <Trash2 aria-hidden />
          {t.profiles.delete}
        </Button>
      </DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogTitle className="text-lg wrap-anywhere">
          {t.profiles.deleteTitle(profile.name)}
        </DialogTitle>
        <DialogDescription>{t.profiles.deleteWarning}</DialogDescription>
        <div className="grid grid-cols-2 gap-2">
          {/* First, so it has the focus when the dialog opens. */}
          <DialogClose asChild>
            <Button variant="outline" className="h-11">
              {t.profiles.cancel}
            </Button>
          </DialogClose>
          <Button
            variant="destructive"
            className="h-11"
            onClick={(event) => remove(event.timeStamp)}
          >
            <Trash2 aria-hidden />
            {t.profiles.confirmDelete}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
