import { lazy, Suspense, type ComponentType } from 'react'
import { createBrowserRouter, Navigate } from 'react-router'

function lazyPage(loader: () => Promise<{ default: ComponentType }>) {
  const Page = lazy(loader)
  return (
    <Suspense fallback={null}>
      <Page />
    </Suspense>
  )
}

export const router = createBrowserRouter(
  [
    {
      path: '/',
      element: lazyPage(() =>
        import('@/features/main-menu/main-menu-page').then((m) => ({ default: m.MainMenuPage })),
      ),
    },
    {
      path: '/play',
      element: lazyPage(() =>
        import('@/features/gameplay/gameplay-page').then((m) => ({ default: m.GameplayPage })),
      ),
    },
    {
      path: '/profiles',
      element: lazyPage(() =>
        import('@/features/profiles/profiles-page').then((m) => ({ default: m.ProfilesPage })),
      ),
    },
    {
      path: '/quests',
      element: lazyPage(() =>
        import('@/features/quests/quests-page').then((m) => ({ default: m.QuestsPage })),
      ),
    },
    {
      path: '/relics',
      element: lazyPage(() =>
        import('@/features/relics/relics-page').then((m) => ({ default: m.RelicsPage })),
      ),
    },
    {
      path: '/settings',
      element: lazyPage(() =>
        import('@/features/settings/settings-page').then((m) => ({ default: m.SettingsPage })),
      ),
    },
    // A tool for developers. Neither the page nor its code is in the production build.
    ...(import.meta.env.DEV
      ? [
          {
            path: '/audio',
            element: lazyPage(() =>
              import('@/features/audio-playground/audio-playground-page').then((m) => ({
                default: m.AudioPlaygroundPage,
              })),
            ),
          },
        ]
      : []),
    { path: '*', element: <Navigate to="/" replace /> },
  ],
  // The app may be served from a subfolder, such as /mindspoker/ on GitHub Pages.
  { basename: import.meta.env.BASE_URL },
)
