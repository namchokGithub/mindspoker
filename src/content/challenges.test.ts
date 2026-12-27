import { describe, expect, it } from 'vitest'

import { applyAction, startRun } from '@/engine'
import { playCheckedRun } from '@/engine/testing'

import { challengeIds, createChallengeConfig, getChallenge } from './challenges'
import { createGameConfig, getDifficulty } from './game-config'

const start = (id: (typeof challengeIds)[number]) =>
  startRun({ runId: 'r', seed: 's', config: createChallengeConfig(id) }).state

describe.each(challengeIds)('%s', (id) => {
  const config = createChallengeConfig(id)

  it('is recognized from the configuration of a run, and is not a difficulty', () => {
    expect(getChallenge(JSON.parse(JSON.stringify(start(id).config)))).toBe(id)
    expect(getDifficulty(config)).toBeUndefined()
  })

  it('has no opponents', () => {
    expect(start(id).opponent).toBeNull()
    expect(config.rounds.some(({ opponentIds }) => opponentIds)).toBe(false)
  })

  it('has six rising targets and no endless mode', () => {
    const targets = config.rounds.map(({ targetScore }) => targetScore)

    expect(targets).toHaveLength(6)
    expect(targets).toEqual([...new Set(targets)].toSorted((a, b) => a - b))
    const won = { ...start(id), status: 'runWon' as const, round: 6 }
    expect(applyAction(won, { type: 'continueRun' })).toMatchObject({ error: 'INVALID_STATUS' })
  })

  it('keeps every invariant and replays exactly', () => {
    const rounds = [1, 20, 9999].map((targetScore) => ({ targetScore }))
    for (let seed = 0; seed < 5; seed++) playCheckedRun(`${id}-${seed}`, { ...config, rounds })
  })
})

it('does not mistake a normal run for a challenge', () => {
  expect(getChallenge(createGameConfig('easy'))).toBeUndefined()
  expect(getChallenge(createGameConfig('normal'))).toBeUndefined()
})

it('applies the rule of each challenge', () => {
  const noDiscards = start('no-discards')
  expect(noDiscards.discardsRemaining).toBe(0)
  expect(
    applyAction(noDiscards, { type: 'discardHand', cardIds: [noDiscards.hand[0]] }),
  ).toMatchObject({ error: 'NO_DISCARDS_REMAINING' })

  expect(start('small-hand').hand).toHaveLength(6)

  const { deck } = start('two-suits')
  expect(deck).toHaveLength(52)
  expect(new Set(deck.map(({ suit }) => suit))).toEqual(new Set(['spades', 'hearts']))
  expect(new Set(deck.map(({ rank, suit }) => rank + suit)).size).toBe(26)
})

it('gives a reward but no money or shop in No Shop', () => {
  const rounds = [1, 20, 9999].map((targetScore) => ({ targetScore }))
  const { events } = playCheckedRun('closed', { ...createChallengeConfig('no-shop'), rounds })
  const types = events.map(({ type }) => type)

  expect(types).toContain('REWARD_CHOSEN')
  expect(types).not.toContain('MONEY_EARNED')
  expect(types).not.toContain('SHOP_OPENED')
})
