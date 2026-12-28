import { MotionConfig } from 'motion/react'
import { useEffect, useSyncExternalStore } from 'react'
import { RouterProvider } from 'react-router/dom'

import { ReplacedTabPage } from '@/app/replaced-tab-page'
import { router } from '@/app/router'
import { playMusic } from '@/audio/play-music'
import { WelcomePage } from '@/features/profiles/welcome-page'
import { useProfilesStore } from '@/stores/profiles-store'
import { useSettingsStore } from '@/stores/settings-store'
import { useTabStore } from '@/stores/tab-store'

const usePathname = () =>
  useSyncExternalStore(
    (onChange) => router.subscribe(onChange),
    () => router.state.location.pathname,
  )

export function App() {
  const reducedMotion = useSettingsStore((state) => state.reducedMotion)
  const language = useSettingsStore((state) => state.language)

  const isReplaced = useTabStore((state) => state.isReplaced)
  const pathname = usePathname()
  // A tool for developers, so it also opens without a profile.
  const isAudioPlayground = import.meta.env.DEV && pathname.endsWith('/audio')
  const hasProfile = useProfilesStore((state) => state.activeId !== null)

  // Screen readers, fonts, and line breaks depend on the language of the page.
  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  useEffect(() => {
    if (reducedMotion) {
      document.documentElement.dataset.reducedMotion = 'true'
    } else {
      delete document.documentElement.dataset.reducedMotion
    }
  }, [reducedMotion])

  // The gameplay page chooses its own music, which depends on the run.
  const isGameplay = hasProfile && pathname.endsWith('/play')
  useEffect(() => {
    if (isReplaced || isAudioPlayground) playMusic(null)
    else if (!isGameplay) playMusic('menu')
  }, [isReplaced, isAudioPlayground, isGameplay])

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      {isReplaced ? (
        <ReplacedTabPage />
      ) : hasProfile || isAudioPlayground ? (
        <RouterProvider router={router} />
      ) : (
        <WelcomePage onCreated={() => void router.navigate('/')} />
      )}
    </MotionConfig>
  )
}
