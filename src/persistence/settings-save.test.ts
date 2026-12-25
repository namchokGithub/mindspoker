import { expect, it } from 'vitest'

import { restoreSettings } from './settings-save'

it('restores complete settings and ignores damaged ones', () => {
  const settings = { sound: false, reducedMotion: true, difficulty: 'normal' }
  expect(restoreSettings(settings)).toEqual(settings)
  expect(restoreSettings({ ...settings, difficulty: 'unknown' })).toBeNull()
  expect(restoreSettings({ sound: 'no' })).toBeNull()
  expect(restoreSettings(undefined)).toBeNull()
})

it('uses easy for settings saved before difficulties existed', () => {
  expect(restoreSettings({ sound: false, reducedMotion: true })).toEqual({
    sound: false,
    reducedMotion: true,
    difficulty: 'easy',
  })
})
