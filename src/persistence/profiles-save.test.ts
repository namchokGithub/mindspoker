import { expect, it } from 'vitest'

import { restoreProfiles } from './profiles-save'

const profiles = [
  {
    id: 'a',
    name: 'A',
    classId: 'gambler',
    ownedRelicIds: ['old-key', 'royal-crown'],
    relicIds: ['royal-crown'],
  },
  { id: 'b', name: 'B', classId: 'wanderer', ownedRelicIds: [], relicIds: [] },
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

it('uses the first class when the saved one is missing or unknown', () => {
  const [{ id, name }] = profiles
  for (const profile of [
    { id, name },
    { id, name, classId: 'removed' },
  ]) {
    expect(restoreProfiles({ activeId: id, profiles: [profile] })?.profiles).toEqual([
      { id, name, classId: 'wanderer', ownedRelicIds: [], relicIds: [] },
    ])
  }
})

it('only uses known relics that are owned, and never more than the slots', () => {
  const ownedRelicIds = [
    'removed',
    'old-key',
    'old-key',
    'royal-crown',
    'last-candle',
    'loaded-dice',
  ]
  const profile = {
    ...profiles[0],
    ownedRelicIds,
    relicIds: ['blood-chalice', ...ownedRelicIds],
  }
  expect(restoreProfiles({ activeId: 'a', profiles: [profile] })?.profiles[0]).toMatchObject({
    ownedRelicIds: ['old-key', 'royal-crown', 'last-candle', 'loaded-dice'],
    relicIds: ['old-key', 'royal-crown', 'last-candle'],
  })
})

it('keeps a used relic from the story, which is never bought', () => {
  const profile = { ...profiles[0], relicIds: ['slimes-hat', 'royal-crown'] }
  expect(restoreProfiles({ activeId: 'a', profiles: [profile] })?.profiles).toEqual([profile])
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
