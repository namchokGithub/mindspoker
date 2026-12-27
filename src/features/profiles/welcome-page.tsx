import { PalaceBackdrop } from '@/components/scene/palace-backdrop'
import { GameLogo } from '@/features/main-menu/game-logo'
import { ProfileNameForm } from '@/features/profiles/profile-name-form'
import { useMessages } from '@/i18n/use-messages'
import { useProfilesStore } from '@/stores/profiles-store'

/** Shown instead of every other page while there are no profiles. */
export function WelcomePage({ onCreated }: { onCreated: () => void }) {
  const t = useMessages()

  return (
    <main className="flex min-h-dvh flex-col items-center justify-evenly gap-6 p-6">
      <PalaceBackdrop />
      <GameLogo />
      <div className="w-full max-w-sm rounded-xl panel-royal p-5">
        <ProfileNameForm
          label={t.profiles.welcome}
          submitLabel={t.profiles.start}
          autoFocus
          others={[]}
          onSubmit={(name) => {
            useProfilesStore.getState().create(name)
            onCreated()
          }}
        />
      </div>
    </main>
  )
}
