import { MotionConfig } from 'motion/react'
import { useEffect } from 'react'
import { RouterProvider } from 'react-router/dom'

import { ReplacedTabPage } from '@/app/replaced-tab-page'
import { router } from '@/app/router'
import { WelcomePage } from '@/features/profiles/welcome-page'
import { useProfilesStore } from '@/stores/profiles-store'
import { useSettingsStore } from '@/stores/settings-store'
import { useTabStore } from '@/stores/tab-store'

export function App() {
  const reducedMotion = useSettingsStore((state) => state.reducedMotion)
  const language = useSettingsStore((state) => state.language)

  const isReplaced = useTabStore((state) => state.isReplaced)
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

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      {isReplaced ? (
        <ReplacedTabPage />
      ) : hasProfile ? (
        <RouterProvider router={router} />
      ) : (
        <WelcomePage onCreated={() => void router.navigate('/')} />
      )}
    </MotionConfig>
  )
}
