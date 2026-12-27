import { beforeEach, describe, expect, it } from 'vitest'

import { getClass } from '@/content/classes'
import { createGameConfig } from '@/content/game-config'
import { getRelics, relicIds } from '@/content/relics'

import { useGameStore } from './game-store'
import { createNextRunConfig } from './next-run-config'
import {
  getActiveProfile,
  getBalance,
  getNameProblem,
  MAX_PROFILES,
  useProfilesStore,
  type ProfileData,
} from './profiles-store'
import { emptyRecords, useRecordsStore } from './records-store'

const store = () => useProfilesStore.getState()
const getNames = () => store().profiles.map(({ name }) => name)
const getActiveName = () => store().profiles.find(({ id }) => id === store().activeId)?.name
const getId = (name: string) => store().profiles.find((profile) => profile.name === name)!.id

beforeEach(() => store().restore([], null, {}))

describe('switching', () => {
  it('keeps the run and records of each profile', () => {
    store().create('A')
    useGameStore.getState().startRun({ seed: 'a', config: createGameConfig() })
    const { game } = useGameStore.getState()
    useRecordsStore.getState().recordRound('easy', 4)

    store().create('B')
    expect(getActiveName()).toBe('B')
    expect(useGameStore.getState()).toMatchObject({ game: null, actions: [], eventBatch: null })
    expect(useRecordsStore.getState()).toMatchObject(emptyRecords)
    useRecordsStore.getState().completeChallenge('no-shop')

    store().select(getId('A'))
    expect(useGameStore.getState().game).toBe(game)
    expect(useRecordsStore.getState()).toMatchObject({
      bestRounds: { easy: 4, normal: 0, hard: 0 },
      completedChallenges: [],
    })
    expect(Object.keys(store().parked)).toEqual([getId('B')])

    store().select(getId('B'))
    expect(useRecordsStore.getState().completedChallenges).toEqual(['no-shop'])
  })

  it('ignores an unknown profile', () => {
    store().create('A')
    store().select('unknown')
    expect(getActiveName()).toBe('A')
  })
})

describe('removing', () => {
  it('selects another profile with its own data when the active one is removed', () => {
    store().create('A')
    useRecordsStore.getState().recordRound('easy', 4)
    store().create('B')
    store().remove(getId('B'))

    expect(getNames()).toEqual(['A'])
    expect(getActiveName()).toBe('A')
    expect(useRecordsStore.getState().bestRounds.easy).toBe(4)
    expect(store().parked).toEqual({})
  })

  it('leaves the active profile alone when another one is removed', () => {
    store().create('A')
    store().create('B')
    useRecordsStore.getState().recordRound('normal', 2)
    store().remove(getId('A'))

    expect(getActiveName()).toBe('B')
    expect(useRecordsStore.getState().bestRounds.normal).toBe(2)
    expect(store().parked).toEqual({})
  })

  it('leaves nothing behind when the last profile is removed', () => {
    store().create('A')
    useRecordsStore.getState().recordRound('easy', 4)
    store().remove(getId('A'))
    expect(store()).toMatchObject({ profiles: [], activeId: null, parked: {} })

    store().create('A')
    expect(useRecordsStore.getState()).toMatchObject(emptyRecords)
  })
})

it('restores the active profile and parks the others', () => {
  const createData = (easy: number): ProfileData => ({
    run: null,
    records: { ...emptyRecords, bestRounds: { easy, normal: 0, hard: 0 } },
  })
  const profiles = [
    { id: 'a', name: 'A', classId: 'wanderer' as const, ownedRelicIds: [], relicIds: [] },
    { id: 'b', name: 'B', classId: 'gambler' as const, ownedRelicIds: [], relicIds: [] },
  ]
  store().restore(profiles, 'b', { a: createData(1), b: createData(2) })

  expect(store()).toMatchObject({ profiles, activeId: 'b' })
  expect(store().parked).toEqual({ a: createData(1) })
  expect(useRecordsStore.getState().bestRounds.easy).toBe(2)
})

it('keeps the class of each profile and uses it for the next run', () => {
  store().create('A')
  store().setClass('alchemist')
  expect(getClass(createNextRunConfig())).toBe('alchemist')

  store().create('B')
  expect(getClass(createNextRunConfig())).toBe('wanderer')

  store().select(getId('A'))
  expect(getClass(createNextRunConfig())).toBe('alchemist')
})

describe('relics', () => {
  const getProfile = () => getActiveProfile(store())!
  const earn = (runsWon: number) =>
    useRecordsStore.setState({ stats: { ...emptyRecords.stats, runsWon } })
  const balance = () => getBalance(getProfile(), useRecordsStore.getState())

  it('buys with coins, once, and uses the relic in the next run', () => {
    store().create('A')
    store().buyRelic('old-key')
    expect(getProfile().ownedRelicIds).toEqual([])

    earn(1)
    expect(balance()).toBe(40)
    store().buyRelic('old-key')
    store().buyRelic('old-key')
    store().buyRelic('lost-hourglass')
    expect(getProfile()).toMatchObject({ ownedRelicIds: ['old-key'], relicIds: ['old-key'] })
    expect(balance()).toBe(20)
    expect(getRelics(createNextRunConfig())).toEqual(['old-key'])

    store().create('B')
    expect(getRelics(createNextRunConfig())).toEqual([])
  })

  it('uses at most three, and only owned ones', () => {
    store().create('A')
    earn(99)
    const [first, second, third, fourth, fifth] = relicIds
    for (const id of [first, second, third, fourth]) store().buyRelic(id)
    expect(getProfile().ownedRelicIds).toHaveLength(4)
    expect(getProfile().relicIds).toEqual([first, second, third])

    store().toggleRelic(fourth)
    expect(getProfile().relicIds).toEqual([first, second, third])
    store().toggleRelic(first)
    store().toggleRelic(fifth)
    store().toggleRelic(fourth)
    expect(getProfile().relicIds).toEqual([second, third, fourth])
  })

  it('uses a class relic only with its class, and brings it back after switching', () => {
    store().create('A')
    earn(99)
    store().buyRelic('high-rollers-ring')
    expect(getProfile()).toMatchObject({ ownedRelicIds: ['high-rollers-ring'], relicIds: [] })
    store().toggleRelic('high-rollers-ring')
    expect(getProfile().relicIds).toEqual([])

    store().setClass('gambler')
    store().toggleRelic('high-rollers-ring')
    expect(getRelics(createNextRunConfig())).toEqual(['high-rollers-ring'])
    store().setClass('wanderer')
    expect(getRelics(createNextRunConfig())).toEqual([])
    store().setClass('gambler')
    expect(getRelics(createNextRunConfig())).toEqual(['high-rollers-ring'])
  })

  it('gives the slot of a relic of another class to a new one', () => {
    store().create('A')
    earn(99)
    store().setClass('gambler')
    for (const id of ['old-key', 'high-rollers-ring', 'royal-crown'] as const) store().buyRelic(id)
    store().setClass('wanderer')
    store().buyRelic('last-candle')

    expect(getRelics(createNextRunConfig())).toEqual(['old-key', 'royal-crown', 'last-candle'])
    store().setClass('gambler')
    expect(getRelics(createNextRunConfig())).toEqual(['old-key', 'royal-crown', 'last-candle'])
  })

  it('cannot buy a relic from the story, and uses it after its chapter', () => {
    store().create('A')
    earn(99)
    store().buyRelic('stopped-watch')
    store().toggleRelic('stopped-watch')
    expect(getProfile()).toMatchObject({ ownedRelicIds: [], relicIds: [] })

    const { stats } = useRecordsStore.getState()
    useRecordsStore.setState({ stats: { ...stats, roundsWon: 1, sacrifices: 3, contracts: 2 } })
    const before = balance()
    store().toggleRelic('stopped-watch')
    expect(getRelics(createNextRunConfig())).toEqual(['stopped-watch'])
    expect(balance()).toBe(before)
  })

  it('does not sell the relic of a locked class', () => {
    store().create('A')
    earn(99)
    store().buyRelic('jesters-mask')
    expect(getProfile().ownedRelicIds).toEqual([])

    useRecordsStore.setState({ completedChallenges: ['no-shop'] })
    store().buyRelic('jesters-mask')
    expect(getProfile().ownedRelicIds).toEqual(['jesters-mask'])
  })
})

describe('names', () => {
  it.each([
    ['  ', 'empty'],
    ['a'.repeat(16), null],
    ['a'.repeat(17), 'tooLong'],
    // 16 visible characters, but 48 codes.
    ['ปี่'.repeat(16), null],
    [' a ', 'taken'],
  ])('checks "%s"', (name, problem) => {
    expect(
      getNameProblem(name, [
        { id: 'a', name: 'A', classId: 'wanderer', ownedRelicIds: [], relicIds: [] },
      ]),
    ).toBe(problem)
  })

  it('trims names and refuses invalid ones', () => {
    store().create(' A ')
    store().create('a')
    store().create('B')
    store().rename(getId('B'), 'A')
    expect(getNames()).toEqual(['A', 'B'])

    store().rename(getId('A'), ' a ')
    expect(getNames()).toEqual(['a', 'B'])
  })

  it('stops at the largest number of profiles', () => {
    for (let index = 0; index <= MAX_PROFILES; index++) store().create(`P${index}`)
    expect(getNames()).toHaveLength(MAX_PROFILES)
    expect(getActiveName()).toBe(`P${MAX_PROFILES - 1}`)
  })
})
