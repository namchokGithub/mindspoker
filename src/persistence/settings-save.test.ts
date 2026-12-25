import { expect, it } from 'vitest'

import { restoreSettings } from './settings-save'

it('restores complete settings and ignores damaged ones', () => {
  expect(restoreSettings({ sound: false, reducedMotion: true })).toEqual({
    sound: false,
    reducedMotion: true,
  })
  expect(restoreSettings({ sound: 'no' })).toBeNull()
  expect(restoreSettings(undefined)).toBeNull()
})
