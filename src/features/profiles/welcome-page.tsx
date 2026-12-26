import { AnimatedLogo } from '@/features/main-menu/animated-logo'
import { ProfileNameForm } from '@/features/profiles/profile-name-form'
import { useMessages } from '@/i18n/use-messages'
import { useProfilesStore } from '@/stores/profiles-store'

/** Shown instead of every other page while there are no profiles. */
export function WelcomePage({ onCreated }: { onCreated: () => void }) {
  const t = useMessages()

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-10 p-6">
      <div className="flex flex-col items-center gap-4">
        <AnimatedLogo className="size-40 sm:size-56" />
        <h1 className="text-4xl font-bold text-primary sm:text-6xl">MindsPoker</h1>
      </div>
      <div className="w-full max-w-xs">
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
