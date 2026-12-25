import { MotionConfig } from 'motion/react'
import { useEffect } from 'react'
import { RouterProvider } from 'react-router/dom'

import { router } from '@/app/router'
import { useSettingsStore } from '@/stores/settings-store'

export function App() {
  const reducedMotion = useSettingsStore((state) => state.reducedMotion)
  const language = useSettingsStore((state) => state.language)

  // Screen readers, fonts, and line breaks depend on the language of the page.
  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <RouterProvider router={router} />
    </MotionConfig>
  )
}
