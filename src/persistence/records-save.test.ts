import { expect, it } from 'vitest'

import { emptyStats } from '@/content/quests'

import { createRecordsSave, restoreRecords } from './records-save'

it('restores the saved records', () => {
  const records = {
    bestRounds: { easy: 9, normal: 0, hard: 3 },
    completedChallenges: ['no-discards' as const, 'two-suits' as const],
    stats: { ...emptyStats, roundsWon: 12, bestHand: 480.5 },
  }

  expect(restoreRecords(createRecordsSave(records))).toEqual(records)
})

it('restores records from before challenges, quests, and Hard, and ignores unknown challenges', () => {
  const bestRounds = { easy: 9, normal: 2 }

  expect(restoreRecords(bestRounds)).toEqual({
    bestRounds: { ...bestRounds, hard: 0 },
    completedChallenges: [],
    stats: emptyStats,
  })
  expect(restoreRecords({ ...bestRounds, challenges: ['removed', 'no-shop'] })).toEqual({
    bestRounds: { ...bestRounds, hard: 0 },
    completedChallenges: ['no-shop'],
    stats: emptyStats,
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
    { easy: 1, normal: 0, stats: { ...emptyStats, runsWon: -1 } },
  ]) {
    expect(restoreRecords(value)).toBeNull()
  }
})
