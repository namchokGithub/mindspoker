import { describe, expect, it } from 'vitest'

import { startRun, type GameEvent, type GameState } from '@/engine'
import { emptyRecords, type Records } from '@/stores/records-store'

import { classChapters, getCompletedClassChapters, type ClassStats } from './class-stories'
import { classIds } from './classes'
import { createGameConfig } from './game-config'
import { opponentIds } from './opponents'
import { isStoryRelic, relicIds, relics } from './relics'
import {
  countEvents,
  chapters,
  emptyStats,
  getCompletedChapters,
  getEarnedCoins,
  getCompletedQuests,
  getProgress,
  getStoryRelicIds,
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
    expect(count(events)).toEqual({
      ...emptyStats,
      bigHands: 2,
      straightsAndFlushes: 1,
      bestHand: 500,
    })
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
      'CONTRACT_COMPLETED',
      'CONTRACT_FAILED',
    ].map((type) => ({ type }) as GameEvent)
    const sacrifice = {
      type: 'HAND_SACRIFICED',
      evolvedCardIds: ['a', 'b'],
    } as unknown as GameEvent
    expect(count([...events, sacrifice])).toEqual({
      ...emptyStats,
      runsWon: 1,
      itemsBought: 2,
      sacrifices: 1,
      cardsEvolved: 2,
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

/** The same value for every count of every class. */
function createClassStats(value: number): ClassStats {
  const stats = Object.fromEntries(Object.keys(emptyStats).map((key) => [key, value]))
  return Object.fromEntries(classIds.map((id) => [id, stats])) as unknown as ClassStats
}

describe('class stories', () => {
  const getIds = (classStats: ClassStats) =>
    getCompletedClassChapters(classStats).map(({ id }) => id)

  it('need the first scene before the second one', () => {
    const { classStats } = emptyRecords
    const contracts = { ...emptyStats, contracts: 5 }
    expect(getIds(classStats)).toEqual([])
    expect(getIds({ ...classStats, gambler: contracts })).toEqual([])
    expect(getIds({ ...classStats, gambler: { ...contracts, roundsWon: 3 } })).toEqual([
      'gambler-1',
      'gambler-2',
    ])
    expect(getIds(createClassStats(20))).toEqual(classChapters.map(({ id }) => id))
  })

  it('pay for the relic of the class', () => {
    for (const classId of classIds) {
      const coins = classChapters
        .filter((chapter) => chapter.classId === classId)
        .reduce((total, chapter) => total + chapter.coins, 0)
      const relicId = relicIds.find((id) => relics[id].classId === classId)!
      expect(coins).toBe(relics[relicId].price)
    }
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

  it('give relics, and end with the stories of every class', () => {
    const records: Records = {
      ...withStats({ roundsWon: 1, sacrifices: 3, contracts: 2, runsWon: 1 }),
      completedChallenges: ['no-shop', 'small-hand'],
      bestRounds: { easy: 20, normal: 20, hard: 5 },
    }
    expect(getIds(records)).toEqual(chapters.slice(0, 5).map(({ id }) => id))

    const finished = { ...records, bestRounds: { ...records.bestRounds, hard: 6 } }
    expect(getIds(finished)).toEqual(chapters.slice(0, 6).map(({ id }) => id))
    expect(getEarnedCoins(finished) - getEarnedCoins(records)).toBe(50)
    expect(getStoryRelicIds(records)).toEqual(['stopped-watch'])
    expect(getStoryRelicIds(finished)).toEqual(['stopped-watch', 'slimes-hat'])

    const done = { ...finished, classStats: createClassStats(20) }
    expect(getIds(done)).toEqual(chapters.map(({ id }) => id))
    expect(getStoryRelicIds(done)).toEqual(relicIds.filter(isStoryRelic))
    expect(getEarnedCoins(done) - getEarnedCoins(finished)).toBe(50 + 6 * 30)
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
