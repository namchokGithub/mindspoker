import { beforeEach, expect, it } from 'vitest'

import { createChallengeConfig } from '@/content/challenges'
import { createGameConfig, type Difficulty } from '@/content/game-config'
import { createClassConfig } from '@/content/classes'
import type { GameConfig } from '@/engine'

import { useGameStore } from './game-store'
import { emptyRecords, useRecordsStore } from './records-store'

const getBest = () => useRecordsStore.getState().bestRounds

/** Starts a run and wins the given round with one card. */
function winRound(config: GameConfig, round: number) {
  useGameStore.getState().startRun({ seed: 's', config })
  const game = { ...useGameStore.getState().game!, round, score: 99_999_999 }
  useGameStore.setState({ game })
  useGameStore.getState().dispatch({ type: 'playHand', cardIds: [game.hand[0]] })
}

const getCompleted = () => useRecordsStore.getState().completedChallenges

beforeEach(() => useRecordsStore.setState(emptyRecords))

it.each<Difficulty>(['easy', 'normal', 'hard'])(
  'keeps the best round of %s on its own',
  (difficulty) => {
    winRound(createGameConfig(difficulty), 8)
    winRound(createGameConfig(difficulty), 3)

    expect(getBest()).toEqual({ easy: 0, normal: 0, hard: 0, [difficulty]: 8 })
  },
)

it('ignores runs that do not match a difficulty', () => {
  winRound({ ...createGameConfig(), rounds: [{ targetScore: 1 }] }, 1)

  expect(getBest()).toEqual({ easy: 0, normal: 0, hard: 0 })
})

it('completes a challenge only by winning its last round, and leaves the best rounds alone', () => {
  // This challenge has the same targets as Easy.
  const config = createChallengeConfig('small-hand')
  winRound(config, 5)
  expect(getCompleted()).toEqual([])

  winRound(config, 6)
  winRound(config, 6)
  expect(getCompleted()).toEqual(['small-hand'])
  expect(getBest()).toEqual({ easy: 0, normal: 0, hard: 0 })
})

it('does not complete a challenge by winning a normal run', () => {
  winRound(createGameConfig(), 6)

  expect(getCompleted()).toEqual([])
})

it('reports a quest in the action that completes it, and only once', () => {
  const getQuests = () => useGameStore.getState().eventBatch!.completedQuests.map(({ id }) => id)
  const config = createGameConfig()
  winRound(config, 1)
  winRound(config, 2)
  expect(useRecordsStore.getState().stats).toMatchObject({ roundsWon: 2, quickWins: 2 })
  expect(getQuests()).toEqual([])

  winRound(config, 3)
  expect(getQuests()).toEqual(['first-wins'])
  winRound(config, 4)
  expect(getQuests()).toEqual([])
})

it('reports a quest that depends on a challenge', () => {
  winRound(createChallengeConfig('small-hand'), 6)
  expect(useGameStore.getState().eventBatch!.completedQuests.map(({ id }) => id)).toEqual([
    'trickster',
    'champion',
  ])
})

it('reports a chapter in the action that completes it, and only once', () => {
  const getChapters = () =>
    useGameStore.getState().eventBatch!.completedChapters.map(({ id }) => id)
  // The second chapter is already done, so it follows the first at once.
  useRecordsStore.setState({ stats: { ...emptyRecords.stats, sacrifices: 3 } })
  winRound(createGameConfig(), 1)
  expect(getChapters()).toEqual(['awakening', 'sacrifice'])
  winRound(createGameConfig(), 2)
  expect(getChapters()).toEqual([])
})

it('remembers each beaten opponent once', () => {
  const getBeaten = () => useRecordsStore.getState().beatenOpponents
  const config = createGameConfig()
  const rounds = [{ targetScore: 1, opponentIds: ['past-self'] }]

  winRound({ ...config, rounds }, 1)
  winRound({ ...config, rounds }, 1)
  expect(getBeaten()).toEqual(['past-self'])

  winRound({ ...config, rounds: [{ targetScore: 1, opponentIds: ['gatekeeper'] }] }, 1)
  expect(getBeaten()).toEqual(['gatekeeper', 'past-self'])
})

it('counts for the class of the run, but not in a challenge', () => {
  const getRounds = () => {
    const { wanderer, gambler } = useRecordsStore.getState().classStats
    return [wanderer.roundsWon, gambler.roundsWon]
  }
  const getScenes = () =>
    useGameStore.getState().eventBatch!.completedClassChapters.map(({ id }) => id)
  winRound(createChallengeConfig('small-hand'), 1)
  expect(getRounds()).toEqual([0, 0])

  const config = createClassConfig('hard', 'gambler')
  winRound(config, 1)
  winRound(config, 2)
  expect(getScenes()).toEqual([])
  winRound(config, 4)
  expect(getRounds()).toEqual([0, 3])
  expect(getScenes()).toEqual(['gambler-1'])
  winRound(config, 5)
  expect(getScenes()).toEqual([])
})
