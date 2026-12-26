import { createBrowserRouter, Navigate } from 'react-router'

import { GameplayPage } from '@/features/gameplay/gameplay-page'
import { MainMenuPage } from '@/features/main-menu/main-menu-page'
import { ProfilesPage } from '@/features/profiles/profiles-page'
import { QuestsPage } from '@/features/quests/quests-page'
import { RelicsPage } from '@/features/relics/relics-page'
import { SettingsPage } from '@/features/settings/settings-page'

export const router = createBrowserRouter(
  [
    { path: '/', element: <MainMenuPage /> },
    { path: '/play', element: <GameplayPage /> },
    { path: '/profiles', element: <ProfilesPage /> },
    { path: '/quests', element: <QuestsPage /> },
    { path: '/relics', element: <RelicsPage /> },
    { path: '/settings', element: <SettingsPage /> },
    { path: '*', element: <Navigate to="/" replace /> },
  ],
  // The app may be served from a subfolder, such as /mindspoker/ on GitHub Pages.
  { basename: import.meta.env.BASE_URL },
)
