import { createBrowserRouter, Navigate } from 'react-router'

import { GameplayPage } from '@/features/gameplay/gameplay-page'
import { MainMenuPage } from '@/features/main-menu/main-menu-page'
import { SettingsPage } from '@/features/settings/settings-page'
import { ShopPage } from '@/features/shop/shop-page'

export const router = createBrowserRouter(
  [
    { path: '/', element: <MainMenuPage /> },
    { path: '/play', element: <GameplayPage /> },
    { path: '/shop', element: <ShopPage /> },
    { path: '/settings', element: <SettingsPage /> },
    { path: '*', element: <Navigate to="/" replace /> },
  ],
  // The app may be served from a subfolder, such as /mindspoker/ on GitHub Pages.
  { basename: import.meta.env.BASE_URL },
)
