import { describe, expect, it } from 'vitest'

import { createDefaultConfig, validateConfig } from './config'
import type { GameConfig, OpponentDefinition } from './types'

describe('createDefaultConfig', () => {
  it('is valid and survives JSON serialization', () => {
    const config = createDefaultConfig()

    expect(() => validateConfig(config)).not.toThrow()
    expect(JSON.parse(JSON.stringify(config))).toEqual(config)
  })

  it('returns an independent object each time', () => {
    const changed = createDefaultConfig()
    changed.rules.handSize = 1
    changed.rankChips.A = 0
    changed.pokerHands.pair.chips = 0
    changed.rounds[0].targetScore = 1
    changed.deck.pop()

    expect(createDefaultConfig()).toMatchObject({
      rules: { handSize: 8 },
      rankChips: { A: 11 },
      pokerHands: { pair: { chips: 10, multiplier: 2 } },
    })
    expect(createDefaultConfig().rounds[0].targetScore).toBe(200)
    expect(createDefaultConfig().deck).toHaveLength(52)
  })
})

const opponent: OpponentDefinition = {
  id: 'a',
  raisedBy: { type: 'cardSuit', suits: ['hearts'] },
  raisePercent: 10,
  money: 1,
}

describe('validateConfig', () => {
  const invalidChanges: [string, (config: GameConfig) => void][] = [
    ['deck', (c) => (c.deck = [])],
    ['rounds', (c) => (c.rounds = [])],
    ['rules.handSize', (c) => (c.rules.handSize = 0)],
    ['rules.flushSize', (c) => (c.rules.flushSize = 2)],
    ['rules.straightSize', (c) => (c.rules.straightSize = 6)],
    ['rules.straightGaps', (c) => (c.rules.straightGaps = 2 as 1)],
    ['maxSelectedCards', (c) => (c.maxSelectedCards = 6)],
    ['minSelectedCards', (c) => (c.minSelectedCards = 0)],
    ['minSelectedCards', (c) => Object.assign(c, { minSelectedCards: 4, maxSelectedCards: 3 })],
    ['playsPerRound', (c) => (c.playsPerRound = 0)],
    ['playsPerRound', (c) => (c.playsPerRound = 1.5)],
    ['discardsPerRound', (c) => (c.discardsPerRound = -1)],
    ['maxEffectDrawsPerAction', (c) => (c.maxEffectDrawsPerAction = Infinity)],
    ['rewardChoices', (c) => (c.rewardChoices = -1)],
    ['rewardPool', (c) => (c.rewardPool = [{ type: 'modifier', definitionId: 'missing' }])],
    ['rankChips.A', (c) => (c.rankChips.A = -1)],
    ['handLevelGains.pair.chips', (c) => (c.handLevelGains.pair.chips = -1)],
    ['cardPool', (c) => (c.cardPool = ['missing'])],
    [
      'gold.addChips',
      (c) =>
        (c.enhancementDefinitions = [
          {
            id: 'gold',
            operations: [{ type: 'addChips', amount: -1 }],
            retriggers: 0,
            anySuit: false,
          },
        ]),
    ],
    [
      'gold.retriggers',
      (c) =>
        (c.enhancementDefinitions = [
          { id: 'gold', operations: [], retriggers: 0.5, anySuit: false },
        ]),
    ],
    ['shop.cardSize', (c) => (c.shop.cardSize = -1)],
    ['endlessGrowth', (c) => (c.endlessGrowth = 1)],
    ['endlessGrowth', (c) => (c.endlessGrowth = Infinity)],
    ['roundMoney', (c) => (c.roundMoney = -1)],
    ['moneyPerPlayLeft', (c) => (c.moneyPerPlayLeft = 0.5)],
    ['shop.modifierPrice', (c) => (c.shop.modifierPrice = -1)],
    ['pokerHands.pair.chips', (c) => (c.pokerHands.pair.chips = NaN)],
    ['pokerHands.pair.multiplier', (c) => (c.pokerHands.pair.multiplier = Infinity)],
    ['rounds[1].targetScore', (c) => (c.rounds[1].targetScore = 0)],
    ['rounds', (c) => (c.rounds[1].opponentIds = ['nobody'])],
    ['endlessOpponentInterval', (c) => (c.endlessOpponentInterval = -1)],
    ['a.raisePercent', (c) => (c.opponentDefinitions = [{ ...opponent, raisePercent: 0 }])],
    ['a.money', (c) => (c.opponentDefinitions = [{ ...opponent, money: -1 }])],
    ['opponentDefinitions', (c) => (c.opponentDefinitions = [opponent, opponent])],
  ]

  it.each(invalidChanges)('rejects an invalid %s', (name, change) => {
    const config = createDefaultConfig()
    change(config)

    expect(() => validateConfig(config)).toThrow(`Invalid config: ${name} must`)
  })

  it('allows a round without discards', () => {
    expect(() => validateConfig({ ...createDefaultConfig(), discardsPerRound: 0 })).not.toThrow()
  })
})
