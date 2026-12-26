import { describe, expect, it } from 'vitest'

import { startRun } from '@/engine'
import { playCheckedRun } from '@/engine/testing'

import { challengeIds, createChallengeConfig } from './challenges'
import { classIds, createClassConfig, getClass } from './classes'
import { createGameConfig, difficulties, getDifficulty, type Difficulty } from './game-config'

describe.each(classIds)('%s', (id) => {
  it.each(Object.keys(difficulties) as Difficulty[])(
    'is recognized in a run in %s',
    (difficulty) => {
      const { config } = startRun({
        runId: 'r',
        seed: 's',
        config: createClassConfig(difficulty, id),
      }).state

      expect(getClass(JSON.parse(JSON.stringify(config)))).toBe(id)
      expect(getDifficulty(config)).toBe(difficulty)
    },
  )

  it('keeps every invariant and replays exactly', () => {
    const config = {
      ...createClassConfig('easy', id),
      rounds: [1, 20, 9999].map((targetScore) => ({ targetScore })),
    }
    for (let seed = 0; seed < 5; seed++) playCheckedRun(`${id}-${seed}`, config)
  })
})

it('has no class in a challenge', () => {
  for (const id of challengeIds) expect(getClass(createChallengeConfig(id))).toBeUndefined()
})

it('applies the rule of each class', () => {
  const normal = createGameConfig('normal')
  expect(createClassConfig('normal', 'wanderer')).toEqual(normal)

  const gambler = createClassConfig('normal', 'gambler')
  expect(gambler).toMatchObject({ contractChoices: 3, roundMoney: 2 })
  gambler.contractDefinitions.forEach(({ stake, payout }, index) => {
    expect(stake).toBe(normal.contractDefinitions[index].stake)
    expect(payout).toBe(normal.contractDefinitions[index].payout + 5)
  })

  const alchemist = createClassConfig('normal', 'alchemist')
  expect(alchemist.discardsPerRound).toBe(3)
  expect(alchemist.sacrificeEvolutions).toMatchObject({ highCard: 0, pair: 2, straight: 4 })

  expect(createClassConfig('normal', 'strategist')).toMatchObject({
    rules: { handSize: 9 },
    discardsPerRound: 5,
    playsPerRound: 3,
  })
  expect(createClassConfig('normal', 'merchant')).toMatchObject({
    roundMoney: 10,
    rewardChoices: 0,
  })

  const trickster = createClassConfig('normal', 'trickster')
  expect(trickster.rules).toMatchObject({ flushSize: 4, straightSize: 4, handSize: 7 })
  expect(normal.rewardPool.length - trickster.rewardPool.length).toBe(2)
})
