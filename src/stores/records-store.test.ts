import { beforeEach, expect, it } from 'vitest'

import { createChallengeConfig } from '@/content/challenges'
import { createGameConfig, type Difficulty } from '@/content/game-config'
import type { GameConfig } from '@/engine'

import { useGameStore } from './game-store'
import { useRecordsStore } from './records-store'

const getBest = () => useRecordsStore.getState().bestRounds

/** Starts a run and wins the given round with one card. */
function winRound(config: GameConfig, round: number) {
  useGameStore.getState().startRun({ seed: 's', config })
  const game = { ...useGameStore.getState().game!, round, score: 99_999_999 }
  useGameStore.setState({ game })
  useGameStore.getState().dispatch({ type: 'playHand', cardIds: [game.hand[0]] })
}

const getCompleted = () => useRecordsStore.getState().completedChallenges

beforeEach(() =>
  useRecordsStore.setState({ bestRounds: { easy: 0, normal: 0 }, completedChallenges: [] }),
)

it.each<Difficulty>(['easy', 'normal'])('keeps the best round of %s on its own', (difficulty) => {
  winRound(createGameConfig(difficulty), 8)
  winRound(createGameConfig(difficulty), 3)

  expect(getBest()).toEqual({ easy: 0, normal: 0, [difficulty]: 8 })
})

it('ignores runs that do not match a difficulty', () => {
  winRound({ ...createGameConfig(), rounds: [{ targetScore: 1 }] }, 1)

  expect(getBest()).toEqual({ easy: 0, normal: 0 })
})

it('completes a challenge only by winning its last round, and leaves the best rounds alone', () => {
  // This challenge has the same targets as Easy.
  const config = createChallengeConfig('small-hand')
  winRound(config, 5)
  expect(getCompleted()).toEqual([])

  winRound(config, 6)
  winRound(config, 6)
  expect(getCompleted()).toEqual(['small-hand'])
  expect(getBest()).toEqual({ easy: 0, normal: 0 })
})

it('does not complete a challenge by winning a normal run', () => {
  winRound(createGameConfig(), 6)

  expect(getCompleted()).toEqual([])
})
