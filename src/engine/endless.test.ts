import { describe, expect, it } from 'vitest'

import { createDefaultConfig } from './config'
import { applyAction } from './game'
import { getTargetScore } from './rules'
import { act, createState, playCheckedRun } from './testing'
import type { GameConfig, GameState } from './types'

const config: Partial<GameConfig> = {
  endlessGrowth: 1.5,
  rounds: [{ targetScore: 10 }, { targetScore: 300 }],
  rewardPool: [{ type: 'handLevel', handType: 'pair' }],
  roundMoney: 4,
  moneyPerPlayLeft: 1,
  shop: { ...createDefaultConfig().shop, size: 1, handLevelPrice: 4 },
}

/** Wins the given round by playing one king, which leaves three plays. */
function win(round: number, overrides: Partial<GameConfig> = {}, state: Partial<GameState> = {}) {
  const ready = createState('KS KD', {
    config: { ...config, ...overrides },
    state: { round, score: 99_999, ...state },
  })
  return act(ready, { type: 'playHand', cardIds: ['card-0'] })
}

describe('target scores', () => {
  it('grow after the last round and round up to a multiple of 100', () => {
    const full = { ...createDefaultConfig(), ...config }

    expect([1, 2, 3, 4, 5].map((round) => getTargetScore(full, round))).toEqual([
      10, 300, 500, 800, 1200,
    ])
  })

  it('never pass the safe integer limit', () => {
    const full = { ...createDefaultConfig(), ...config }

    expect(getTargetScore(full, 500)).toBe(Number.MAX_SAFE_INTEGER)
  })
})

describe('endless mode', () => {
  it('still wins the run at the last round, without money or a reward', () => {
    const { state } = win(2)

    expect(state).toMatchObject({ status: 'runWon', money: 0, rewardOptions: [], shop: null })
  })

  it('gives money, a reward, and a shop when the run continues', () => {
    const { state, events } = act(win(2).state, { type: 'continueRun' })

    expect(events.map(({ type }) => type)).toEqual([
      'RUN_CONTINUED',
      'MONEY_EARNED',
      'REWARD_OFFERED',
    ])
    expect(state).toMatchObject({ status: 'roundWon', round: 2, money: 7 })

    const shopping = act(state, { type: 'chooseReward', optionIndex: 0 }).state
    expect(shopping.shop!.items).toHaveLength(1)
    const next = act(shopping, { type: 'nextRound' })
    expect(next.state).toMatchObject({ status: 'playing', round: 3, score: 0 })
    expect(next.events[0]).toEqual({ type: 'ROUND_STARTED', round: 3, targetScore: 500 })
  })

  it('uses the grown target, and does not win the run again', () => {
    // One king scores 15.
    const { state, events } = win(3, {}, { score: 485 })
    expect(state).toMatchObject({ status: 'roundWon', round: 3 })
    expect(events.some(({ type }) => type === 'RUN_WON')).toBe(false)

    expect(win(3, {}, { score: 484 }).state.status).toBe('playing')
    expect(win(3, {}, { score: 0, playsRemaining: 1 }).state.status).toBe('runLost')
  })

  it.each([
    ['endless mode is off', win(2, { endlessGrowth: null }).state],
    ['the run is not won yet', win(1).state],
    ['the run is lost', win(3, {}, { score: 0, playsRemaining: 1 }).state],
  ])('cannot continue when %s', (_, state) => {
    expect(applyAction(state, { type: 'continueRun' })).toMatchObject({ error: 'INVALID_STATUS' })
  })

  it('keeps every invariant and replays exactly over random runs', () => {
    let furthest = 0
    for (let seed = 0; seed < 15; seed++) {
      const { state } = playCheckedRun(`endless-${seed}`, {
        ...createDefaultConfig(),
        ...config,
        endlessGrowth: 1.1,
        rounds: [{ targetScore: 1 }, { targetScore: 1 }],
      })
      expect(state.status).toBe('runLost')
      furthest = Math.max(furthest, state.round)
    }
    expect(furthest).toBeGreaterThan(3)
  })
})
