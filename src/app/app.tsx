import { MotionConfig } from 'motion/react'
import { useEffect } from 'react'
import { RouterProvider } from 'react-router/dom'

import { router } from '@/app/router'
import { WelcomePage } from '@/features/profiles/welcome-page'
import { useProfilesStore } from '@/stores/profiles-store'
import { useSettingsStore } from '@/stores/settings-store'

export function App() {
  const reducedMotion = useSettingsStore((state) => state.reducedMotion)
  const language = useSettingsStore((state) => state.language)

  const hasProfile = useProfilesStore((state) => state.activeId !== null)

  // Screen readers, fonts, and line breaks depend on the language of the page.
  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      {hasProfile ? (
        <RouterProvider router={router} />
      ) : (
        <WelcomePage onCreated={() => void router.navigate('/')} />
      )}
    </MotionConfig>
  )
}
