import './index.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App } from '@/app/app'
import { initSounds } from '@/audio/play-sound'
import { initPersistence } from '@/persistence'

// Restoring first prevents a new run from replacing the saved one.
void initPersistence().then(() => {
  initSounds()
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
