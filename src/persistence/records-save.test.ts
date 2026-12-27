import { expect, it } from 'vitest'

import { emptyStats } from '@/content/quests'
import { emptyRecords } from '@/stores/records-store'

import { createRecordsSave, restoreRecords } from './records-save'

it('restores the saved records', () => {
  const records = {
    bestRounds: { easy: 9, normal: 0, hard: 3 },
    completedChallenges: ['no-discards' as const, 'two-suits' as const],
    beatenOpponents: ['gatekeeper' as const, 'past-self' as const],
    stats: { ...emptyStats, calmDuels: 1, roundsWon: 12, bestHand: 480.5 },
    classStats: {
      ...emptyRecords.classStats,
      alchemist: { ...emptyStats, cardsEvolved: 7, roundsWon: 2 },
    },
  }

  expect(restoreRecords(createRecordsSave(records))).toEqual(records)
})

it('restores records from before challenges, quests, and Hard, and ignores unknown challenges', () => {
  const bestRounds = { easy: 9, normal: 2 }

  expect(restoreRecords(bestRounds)).toEqual({
    bestRounds: { ...bestRounds, hard: 0 },
    completedChallenges: [],
    beatenOpponents: [],
    stats: emptyStats,
    classStats: emptyRecords.classStats,
  })
  expect(restoreRecords({ ...bestRounds, challenges: ['removed', 'no-shop'] })).toEqual({
    bestRounds: { ...bestRounds, hard: 0 },
    completedChallenges: ['no-shop'],
    beatenOpponents: [],
    stats: emptyStats,
    classStats: emptyRecords.classStats,
  })
})

it('keeps stats from before opponents, and ignores unknown opponents', () => {
  const { calmDuels, cardsEvolved, straightsAndFlushes, ...oldStats } = {
    ...emptyStats,
    runsWon: 4,
  }
  const old = { easy: 9, normal: 2, hard: 1, stats: oldStats }

  expect(restoreRecords(old)).toMatchObject({
    beatenOpponents: [],
    stats: { runsWon: 4, calmDuels, cardsEvolved, straightsAndFlushes },
    classStats: emptyRecords.classStats,
  })
  expect(restoreRecords({ ...old, opponents: ['removed', 'gatekeeper'] })).toMatchObject({
    beatenOpponents: ['gatekeeper'],
  })
})

it('ignores the stats of an unknown class', () => {
  const classes = { removed: emptyStats, gambler: { ...emptyStats, contracts: 2 } }
  expect(restoreRecords({ easy: 0, normal: 0, classes })?.classStats).toEqual({
    ...emptyRecords.classStats,
    gambler: { ...emptyStats, contracts: 2 },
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
