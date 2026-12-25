import { expect, it } from 'vitest'

import { createRecordsSave, restoreRecords } from './records-save'

it('restores the saved records', () => {
  const records = {
    bestRounds: { easy: 9, normal: 0 },
    completedChallenges: ['no-discards' as const, 'two-suits' as const],
  }

  expect(restoreRecords(createRecordsSave(records))).toEqual(records)
})

it('restores records from before challenges, and ignores unknown challenges', () => {
  const bestRounds = { easy: 9, normal: 2 }

  expect(restoreRecords(bestRounds)).toEqual({ bestRounds, completedChallenges: [] })
  expect(restoreRecords({ ...bestRounds, challenges: ['removed', 'no-shop'] })).toEqual({
    bestRounds,
    completedChallenges: ['no-shop'],
  })
})

it('ignores damaged records', () => {
  for (const value of [
    undefined,
    'text',
    { easy: 9 },
    { easy: -1, normal: 0 },
    { easy: 1.5, normal: 0 },
    { easy: 1, normal: 0, challenges: 'no-shop' },
  ]) {
    expect(restoreRecords(value)).toBeNull()
  }
})
