import { describe, expect, it } from 'vitest'

import { startRun, type GameEvent, type GameState } from '@/engine'
import { emptyRecords, type Records } from '@/stores/records-store'

import { classIds } from './classes'
import { createGameConfig } from './game-config'
import { opponentIds } from './opponents'
import {
  countEvents,
  chapters,
  emptyStats,
  getCompletedChapters,
  getEarnedCoins,
  getCompletedQuests,
  getProgress,
  isClassUnlocked,
  quests,
  type PlayStats,
} from './quests'

const { state } = startRun({ runId: 'r', seed: 's', config: createGameConfig() })

const withStats = (stats: Partial<PlayStats>): Records => ({
  ...emptyRecords,
  stats: { ...emptyStats, ...stats },
})

const playHand = (handType: string, finalScore: number) =>
  ({
    type: 'HAND_PLAYED',
    cardIds: [],
    roundScore: 0,
    result: { handType, finalScore },
  }) as unknown as GameEvent

describe('counting', () => {
  const count = (events: GameEvent[], changes: Partial<GameState> = {}) =>
    countEvents(emptyStats, events, { ...state, ...changes })

  it('counts strong hands and keeps the best score', () => {
    const events = [playHand('pair', 500), playHand('straight', 200), playHand('fullHouse', 300)]
    expect(count(events)).toEqual({ ...emptyStats, bigHands: 2, bestHand: 500 })
    expect(count([playHand('pair', Infinity)]).bestHand).toBe(Number.MAX_SAFE_INTEGER)
  })

  it.each([
    [1, 0],
    [2, 1],
  ])('with %i plays left, counts %i quick wins', (playsRemaining, quickWins) => {
    const events: GameEvent[] = [{ type: 'ROUND_WON', round: 1, score: 1 }]
    expect(count(events, { playsRemaining })).toEqual({ ...emptyStats, roundsWon: 1, quickWins })
  })

  it('counts wins, purchases, sacrifices, and contracts', () => {
    const events = [
      'RUN_WON',
      'ITEM_BOUGHT',
      'ITEM_BOUGHT',
      'HAND_SACRIFICED',
      'CONTRACT_COMPLETED',
      'CONTRACT_FAILED',
    ].map((type) => ({ type }) as GameEvent)
    expect(count(events)).toEqual({
      ...emptyStats,
      runsWon: 1,
      itemsBought: 2,
      sacrifices: 1,
      contracts: 1,
    })
  })
})

it.each([
  ['past-self', 0, 1],
  ['past-self', 1, 0],
  ['gatekeeper', 0, 0],
])('after beating %s with %i raises, counts %i calm duels', (definitionId, raises, calmDuels) => {
  const event: GameEvent = { type: 'OPPONENT_BEATEN', definitionId, raises, money: 3 }
  expect(countEvents(emptyStats, [event], state).calmDuels).toBe(calmDuels)
})

it('counts different opponents', () => {
  const getIds = (beatenOpponents: Records['beatenOpponents']) =>
    getCompletedQuests({ ...emptyRecords, beatenOpponents }).map(({ id }) => id)
  expect(getIds(['gatekeeper'])).toEqual(['first-duel'])
  expect(getIds([...opponentIds])).toEqual(['first-duel', 'all-duels'])
})

describe('progress', () => {
  it('starts empty', () => {
    expect(getCompletedQuests(emptyRecords)).toEqual([])
    expect(getEarnedCoins(emptyRecords)).toBe(0)
  })

  it('stops at the goal and pays once', () => {
    const records = withStats({ roundsWon: 99 })
    const quest = quests.find(({ id }) => id === 'first-wins')!
    expect(getProgress(quest, records)).toBe(quest.goal)
    expect(getEarnedCoins(records)).toBe(quest.coins + chapters[0].coins)
  })

  it('pays for every won run', () => {
    const quest = quests.find(({ id }) => id === 'champion')!
    expect(getEarnedCoins(withStats({ runsWon: 3 }))).toBe(quest.coins + 30)
  })

  it('uses records from before quests', () => {
    const records: Records = {
      ...emptyRecords,
      bestRounds: { easy: 2, normal: 0, hard: 9 },
      completedChallenges: ['no-shop'],
    }
    expect(getCompletedQuests(records).map(({ id }) => id)).toEqual(['trickster', 'endless'])
  })
})

describe('chapters', () => {
  const getIds = (records: Records) => getCompletedChapters(records).map(({ id }) => id)

  it('are completed in order', () => {
    expect(getIds(emptyRecords)).toEqual([])
    expect(getIds(withStats({ sacrifices: 3, contracts: 2 }))).toEqual([])
    expect(getIds(withStats({ roundsWon: 1, sacrifices: 3, contracts: 1 }))).toEqual([
      'awakening',
      'sacrifice',
    ])
  })

  it('end with a won run in Hard, and all pay coins', () => {
    const records: Records = {
      ...withStats({ roundsWon: 1, sacrifices: 3, contracts: 2, runsWon: 1 }),
      completedChallenges: ['no-shop', 'small-hand'],
      bestRounds: { easy: 20, normal: 20, hard: 5 },
    }
    expect(getIds(records)).toEqual(chapters.slice(0, 5).map(({ id }) => id))

    const finished = { ...records, bestRounds: { ...records.bestRounds, hard: 6 } }
    expect(getIds(finished)).toEqual(chapters.map(({ id }) => id))
    expect(getEarnedCoins(finished) - getEarnedCoins(records)).toBe(50)
  })
})

it('unlocks three classes with quests and leaves the others open', () => {
  const getUnlocked = (records: Records) => classIds.filter((id) => isClassUnlocked(id, records))
  expect(getUnlocked(emptyRecords)).toEqual(['wanderer', 'gambler', 'alchemist'])
  expect(getUnlocked(withStats({ quickWins: 5, itemsBought: 14 }))).toEqual([
    'wanderer',
    'gambler',
    'alchemist',
    'strategist',
  ])
})
