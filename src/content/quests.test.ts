import { describe, expect, it } from 'vitest'

import { startRun, type GameEvent, type GameState } from '@/engine'
import { emptyRecords, type Records } from '@/stores/records-store'

import { classIds } from './classes'
import { createGameConfig } from './game-config'
import {
  countEvents,
  emptyStats,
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

describe('progress', () => {
  it('starts empty', () => {
    expect(getCompletedQuests(emptyRecords)).toEqual([])
    expect(getEarnedCoins(emptyRecords)).toBe(0)
  })

  it('stops at the goal and pays once', () => {
    const records = withStats({ roundsWon: 99 })
    const quest = quests.find(({ id }) => id === 'first-wins')!
    expect(getProgress(quest, records)).toBe(quest.goal)
    expect(getEarnedCoins(records)).toBe(quest.coins)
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
