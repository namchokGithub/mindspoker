import { describe, expect, it } from 'vitest'

import { createDefaultConfig } from './config'
import { applyAction, startRun } from './game'
import { act, createState, playCheckedRun } from './testing'
import type { GameConfig, GameState } from './types'

const ids = ['a', 'b', 'c', 'd', 'e', 'f']
const config: Partial<GameConfig> = {
  modifierDefinitions: ids.map((id) => ({ id, ruleChanges: [], retriggers: [], effects: [] })),
  rewardPool: [
    ...ids.map((definitionId) => ({ type: 'modifier' as const, definitionId })),
    { type: 'handLevel', handType: 'pair' },
  ],
  rewardChoices: 0,
  roundMoney: 4,
  moneyPerPlayLeft: 1,
  shop: {
    size: 3,
    cardSize: 0,
    cardPrice: 0,
    modifierPrice: 6,
    handLevelPrice: 4,
    rerollPrice: 2,
    rerollPriceIncrease: 1,
  },
}
const levelsOnly: Partial<GameConfig> = {
  ...config,
  rewardPool: [{ type: 'handLevel', handType: 'pair' }],
}

/** Wins the current round by playing one king, which leaves three plays. */
function win(overrides: Partial<GameConfig> = config, state: Partial<GameState> = {}) {
  const ready = createState('KS KD', { config: overrides, state: { score: 199, ...state } })
  return act(ready, { type: 'playHand', cardIds: ['card-0'] })
}

describe('money', () => {
  it('is earned for the round and for each play left, and adds up', () => {
    const { state, events } = win(config, { money: 5 })

    expect(events).toContainEqual({ type: 'MONEY_EARNED', amount: 4 + 3 })
    expect(state.money).toBe(5 + 7)
  })

  it.each([
    ['winning the run', { round: 6, score: 999 }],
    ['losing', { score: 0, playsRemaining: 1 }],
  ])('is not earned after %s', (_, state) => {
    const next = win(config, state).state

    expect(next).toMatchObject({ money: 0, shop: null })
  })
})

describe('shop', () => {
  it('opens after the round with different items at their prices', () => {
    const { state, events } = win()
    const { items, rerollPrice } = state.shop!

    expect(items).toHaveLength(3)
    expect(new Set(items.map(({ reward }) => JSON.stringify(reward))).size).toBe(3)
    for (const { reward, price, sold } of items) {
      expect(price).toBe(reward.type === 'modifier' ? 6 : 4)
      expect(sold).toBe(false)
    }
    expect(rerollPrice).toBe(2)
    expect(events.at(-1)).toEqual({ type: 'SHOP_OPENED', items })
  })

  it('waits for the reward choice, and does not sell the chosen modifier', () => {
    const { state } = win({
      ...config,
      rewardChoices: 3,
      rewardPool: config.rewardPool!.slice(0, 4),
    })
    expect(state.shop).toBeNull()
    expect(applyAction(state, { type: 'rerollShop' })).toMatchObject({ error: 'INVALID_STATUS' })

    const chosen = act(state, { type: 'chooseReward', optionIndex: 0 }).state
    expect(chosen.shop!.items).toHaveLength(3)
    expect(chosen.shop!.items.map(({ reward }) => reward)).not.toContainEqual(
      state.rewardOptions[0],
    )
  })

  it.each([
    ['the size is 0', { ...config, shop: { ...config.shop!, size: 0 } }],
    ['there is nothing to sell', { ...config, rewardPool: [] }],
  ])('stays closed when %s', (_, overrides) => {
    const { state } = win(overrides)

    expect(state.shop).toBeNull()
    expect(act(state, { type: 'nextRound' }).state.round).toBe(2)
  })

  it('sells a hand level once and takes the money', () => {
    const { state } = win(levelsOnly)
    const bought = act(state, { type: 'buyItem', itemIndex: 0 })

    expect(bought.state.handLevels.pair).toBe(2)
    expect(bought.state.money).toBe(7 - 4)
    expect(bought.state.shop!.items[0].sold).toBe(true)
    expect(bought.events).toEqual([
      { type: 'ITEM_BOUGHT', reward: { type: 'handLevel', handType: 'pair' }, price: 4 },
    ])
    expect(applyAction(bought.state, { type: 'buyItem', itemIndex: 0 })).toMatchObject({
      error: 'INVALID_ITEM',
    })
  })

  it('adds a bought modifier on the right and never stocks it again', () => {
    const modifiersOnly = { ...config, rewardPool: config.rewardPool!.slice(0, 3) }
    const { state } = win({ ...modifiersOnly, startingModifierIds: ['a'] }, { money: 20 })
    const { reward } = state.shop!.items[1]
    const bought = act(state, { type: 'buyItem', itemIndex: 1 }).state

    expect(bought.modifiers.map(({ id }) => id)).toEqual(['modifier-0', 'modifier-1'])
    expect(reward).toEqual({ type: 'modifier', definitionId: bought.modifiers[1].definitionId })
    const rerolled = act(bought, { type: 'rerollShop' }).state
    expect(rerolled.shop!.items).toHaveLength(1)
    expect(rerolled.shop!.items[0].reward).not.toEqual(reward)
  })

  it('rerolls for a rising price that resets in the next shop', () => {
    const { state } = win(config, { money: 10 })
    const first = act(state, { type: 'rerollShop' })
    const second = act(first.state, { type: 'rerollShop' })

    expect([first.state.money, second.state.money]).toEqual([15, 12])
    expect(second.state.shop!.rerollPrice).toBe(4)
    expect(first.events).toEqual([
      { type: 'SHOP_REROLLED', items: first.state.shop!.items, price: 2 },
    ])

    const next = act(second.state, { type: 'nextRound' }).state
    expect(next).toMatchObject({ shop: null, money: 12 })
    const won = act({ ...next, score: 299 }, { type: 'playHand', cardIds: [next.hand[0]] }).state
    expect(won.shop!.rerollPrice).toBe(2)
  })

  it('accepts the exact price and rejects one less', () => {
    const { state } = win(levelsOnly)
    const buy = { type: 'buyItem', itemIndex: 0 } as const

    expect(act({ ...state, money: 4 }, buy).state.money).toBe(0)
    expect(applyAction({ ...state, money: 3 }, buy)).toMatchObject({ error: 'NOT_ENOUGH_MONEY' })
    expect(act({ ...state, money: 2 }, { type: 'rerollShop' }).state.money).toBe(0)
    expect(applyAction({ ...state, money: 1 }, { type: 'rerollShop' })).toMatchObject({
      error: 'NOT_ENOUGH_MONEY',
    })
  })

  it('rejects items that do not exist and buying during a round', () => {
    const { state } = win()

    for (const itemIndex of [-1, 0.5, 3]) {
      expect(applyAction(state, { type: 'buyItem', itemIndex })).toMatchObject({
        error: 'INVALID_ITEM',
      })
    }
    const playing = act(state, { type: 'nextRound' }).state
    expect(applyAction(playing, { type: 'buyItem', itemIndex: 0 })).toMatchObject({
      error: 'INVALID_STATUS',
    })
  })

  it('does not change later cards or rewards', () => {
    const play = (rerolls: number) => {
      const options = {
        ...createDefaultConfig(),
        ...config,
        rewardChoices: 3,
        rounds: [1, 1, 1].map((targetScore) => ({ targetScore })),
      }
      let { state } = startRun({ runId: 'r', seed: 's', config: options })
      state = act(state, { type: 'playHand', cardIds: [state.hand[0]] }).state
      state = act(state, { type: 'chooseReward', optionIndex: null }).state
      for (let i = 0; i < rerolls; i++) state = act(state, { type: 'rerollShop' }).state
      state = act(state, { type: 'nextRound' }).state
      const { hand } = state
      const won = act(state, { type: 'playHand', cardIds: [hand[0]] }).state
      return { hand, rewards: won.rewardOptions }
    }

    expect(play(2)).toEqual(play(0))
  })

  it('keeps every invariant and replays exactly over random runs', () => {
    const counts = { ITEM_BOUGHT: 0, SHOP_REROLLED: 0 }
    for (let seed = 0; seed < 20; seed++) {
      const { events } = playCheckedRun(`shop-${seed}`, {
        ...createDefaultConfig(),
        ...config,
        rewardChoices: 3,
        rounds: [1, 20, 40, 9999].map((targetScore) => ({ targetScore })),
      })
      for (const { type } of events) {
        if (type === 'ITEM_BOUGHT' || type === 'SHOP_REROLLED') counts[type]++
      }
    }
    expect(counts.ITEM_BOUGHT).toBeGreaterThan(10)
    expect(counts.SHOP_REROLLED).toBeGreaterThan(10)
  })
})
