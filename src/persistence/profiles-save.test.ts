import { expect, it } from 'vitest'

import { restoreProfiles } from './profiles-save'

const profiles = [
  { id: 'a', name: 'A' },
  { id: 'b', name: 'B' },
]

it('restores profiles', () => {
  expect(restoreProfiles({ activeId: 'b', profiles })).toEqual({ activeId: 'b', profiles })
  expect(restoreProfiles({ activeId: null, profiles: [] })).toEqual({
    activeId: null,
    profiles: [],
  })
})

it('selects the first profile when the active one does not exist', () => {
  expect(restoreProfiles({ activeId: 'removed', profiles })?.activeId).toBe('a')
  expect(restoreProfiles({ activeId: null, profiles })?.activeId).toBe('a')
})

it('ignores damaged profiles', () => {
  for (const value of [
    undefined,
    'text',
    { profiles },
    { activeId: 'a', profiles: [{ id: 'a' }] },
    { activeId: 'a', profiles: [{ id: 'a', name: '' }] },
    { activeId: 'a', profiles: [profiles[0], profiles[0]] },
  ]) {
    expect(restoreProfiles(value)).toBeNull()
  }
})
