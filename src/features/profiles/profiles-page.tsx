import { CircleCheck, Pencil, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'

import { PageLayout } from '@/app/page-layout'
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
import { ProfileNameForm } from '@/features/profiles/profile-name-form'
import { useMessages } from '@/i18n/use-messages'
import { canContinueRun } from '@/lib/can-continue-run'
import { formatBestRounds } from '@/lib/format-best-rounds'
import { useGameStore } from '@/stores/game-store'
import {
  MAX_PROFILES,
  useProfilesStore,
  type Profile,
  type ProfileData,
} from '@/stores/profiles-store'
import { useRecordsStore } from '@/stores/records-store'

/** Long enough to ignore the second tap of a double tap. */
const DOUBLE_TAP_MS = 400

export function ProfilesPage() {
  const t = useMessages()
  const { profiles, activeId, parked, create } = useProfilesStore()
  const game = useGameStore((state) => state.game)
  const actions = useGameStore((state) => state.actions)
  const records = useRecordsStore()
  const headingRef = useRef<HTMLHeadingElement>(null)

  return (
    <PageLayout title={t.profiles.title} className="max-w-md">
      <section aria-labelledby="profile-list" className="flex flex-col gap-2">
        <h2
          id="profile-list"
          ref={headingRef}
          tabIndex={-1}
          className="text-lg font-semibold outline-none"
        >
          {t.profiles.count(profiles.length, MAX_PROFILES)}
        </h2>
        <ul className="flex flex-col gap-2">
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
              // The button that opened the dialog is gone, so the focus needs a new place.
              onRemoved={() => requestAnimationFrame(() => headingRef.current?.focus())}
            />
          ))}
        </ul>
      </section>

      {profiles.length < MAX_PROFILES ? (
        <section className="rounded-lg border bg-card p-4">
          <ProfileNameForm
            label={t.profiles.newProfile}
            submitLabel={t.profiles.create}
            others={profiles}
            onSubmit={create}
          />
        </section>
      ) : (
        <p className="text-center text-sm text-muted-foreground">{t.profiles.full}</p>
      )}
    </PageLayout>
  )
}

interface ProfileItemProps {
  profile: Profile
  isActive: boolean
  /** Missing when the profile has not been played yet. */
  data: ProfileData | undefined
  onRemoved: () => void
}

function ProfileItem({ profile, isActive, data, onRemoved }: ProfileItemProps) {
  const t = useMessages()
  const select = useProfilesStore((state) => state.select)
  const game = data?.run?.game ?? null
  const completedCount = data?.records.completedChallenges.length ?? 0
  const questCount = data ? getCompletedQuests(data.records).length : 0
  const details = [
    t.profiles.className(t.classNames[profile.classId]),
    canContinueRun(game) && t.profiles.runInProgress(game.round),
    data && formatBestRounds(data.records.bestRounds, t),
    completedCount > 0 && t.profiles.challenges(completedCount, challengeIds.length),
    questCount > 0 && t.quests.completed(questCount, quests.length),
  ].filter((detail) => typeof detail === 'string')

  return (
    <li className="flex flex-col gap-2 rounded-lg border bg-card p-4">
      <div className="flex items-start justify-between gap-2">
        <h3 className="min-w-0 font-semibold wrap-anywhere">{profile.name}</h3>
        {isActive && (
          <p className="flex shrink-0 items-center gap-1 text-sm font-medium text-primary">
            <CircleCheck aria-hidden className="size-4" />
            {t.profiles.active}
          </p>
        )}
      </div>
      <ul className="text-sm text-muted-foreground">
        {(details.length > 1 ? details : [...details, t.profiles.noRecords]).map((detail) => (
          <li key={detail}>{detail}</li>
        ))}
      </ul>
      <div className="flex gap-2">
        {!isActive && (
          <Button
            variant="secondary"
            className="h-11 flex-1"
            aria-label={t.profiles.selectProfile(profile.name)}
            onClick={() => select(profile.id)}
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
          className="h-11 flex-1"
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
          className="h-11 flex-1"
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
