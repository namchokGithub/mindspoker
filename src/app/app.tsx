import { MotionConfig } from 'motion/react'
import { RouterProvider } from 'react-router/dom'

import { router } from '@/app/router'
import { useSettingsStore } from '@/stores/settings-store'

export function App() {
  const reducedMotion = useSettingsStore((state) => state.reducedMotion)

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <RouterProvider router={router} />
    </MotionConfig>
  )
}
