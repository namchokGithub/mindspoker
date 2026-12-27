import { describe, expect, it } from 'vitest'

import { previewHand, startRun, type PokerHandType } from '@/engine'
import { createState, parseCards, playCheckedRun } from '@/engine/testing'

import { classIds, createClassConfig, getClass } from './classes'
import { createGameConfig } from './game-config'
import { applyRelics, getRelics, relicIds, relics, type RelicId } from './relics'

const normal = createGameConfig('normal')

it.each(relicIds)('plays full runs with %s', (id) => {
  const config = { ...applyRelics(normal, [id]), endlessGrowth: null }
  for (let seed = 0; seed < 5; seed++) playCheckedRun(`${id}-${seed}`, config)
})

it('changes nothing without relics', () => {
  expect(applyRelics(normal, [])).toEqual(normal)
  expect(getRelics(normal)).toEqual([])
})

it('adds the changes of every relic', () => {
  const config = applyRelics(normal, relicIds)
  expect(config).toMatchObject({
    shop: { size: normal.shop.size + 1 },
    roundMoney: normal.roundMoney + 2,
    discardsPerRound: normal.discardsPerRound + 1,
    sacrificesPerRound: 2,
    // Cursed Mirror and Slime's Hat cancel each other out.
    rules: { handSize: 8 },
    playsPerRound: normal.playsPerRound - 1,
    rewardChoices: normal.rewardChoices + 1,
    moneyPerPlayLeft: normal.moneyPerPlayLeft + 2,
    sacrificeEvolutions: { highCard: 2, pair: 2, straight: 4 },
  })
  expect(config.shop).toMatchObject({ rerollPrice: 0, rerollPriceIncrease: 3 })
  // High Roller's Ring also doubles the bonus of Loaded Dice.
  config.contractDefinitions.forEach(({ stake, payout }, index) => {
    expect(stake).toBe(normal.contractDefinitions[index].stake)
    expect(payout).toBe((normal.contractDefinitions[index].payout + 3) * 2)
  })
  // Relics can only be bought with coins.
  expect(config.rewardPool).toEqual(normal.rewardPool)
})

it('changes something with every relic', () => {
  for (const id of relicIds) {
    const { ruleChanges, effects, change } = relics[id]
    expect(ruleChanges ?? effects ?? change).toBeDefined()
  }
})

it('applies the relics from the story', () => {
  const config = applyRelics(createClassConfig('normal', 'alchemist'), ['book-of-names'])
  // Never more than the cards of a hand.
  expect(config.sacrificeEvolutions).toMatchObject({ highCard: 0, pair: 3, straight: 5 })

  const { opponentDefinitions } = applyRelics(normal, ['stopped-watch'])
  expect(opponentDefinitions.map(({ raisePercent }) => raisePercent)).toEqual([10, 7, 9, 13])
  expect(applyRelics(normal, ['slimes-hat']).rules.handSize).toBe(9)
})

it('gives the same rules in any order, and keeps the order of the modifiers', () => {
  const ids: RelicId[] = ['high-rollers-ring', 'loaded-dice']
  const config = applyRelics(normal, ids)
  expect(config.contractDefinitions).toEqual(
    applyRelics(normal, ids.toReversed()).contractDefinitions,
  )
  expect(getRelics(config)).toEqual(ids)
})

it('has one relic for each class', () => {
  const owners = relicIds.flatMap((id) => relics[id].classId ?? [])
  expect(owners.toSorted()).toEqual(classIds.toSorted())
})

function preview(id: RelicId, hand: string, lastHandType: PokerHandType | null = null) {
  const deck = parseCards(hand).map(({ rank, suit }) => ({ rank, suit }))
  const config = { ...applyRelics(normal, [id]), deck }
  const state = createState(hand, { config, state: { lastHandType } })
  return previewHand(state, state.hand)!
}

it('applies the effects of the relics that change hands', () => {
  expect(preview('broken-compass', '5S 6D 8H 9C 10S').handType).toBe('straight')
  expect(preview('echo-crystal', 'KS KD').multiplier).toBe(2)
  expect(preview('echo-crystal', 'KS KD', 'pair').multiplier).toBe(3)
  expect(preview('jesters-mask', 'KS KD').multiplier).toBe(2)
  for (const hand of ['5S 6D 7H 8C 9S', '2H 5H 7H 9H KH', '10H JH QH KH AH']) {
    expect(preview('jesters-mask', hand).multiplier).toBe(preview('old-key', hand).multiplier + 3)
  }
})

describe.each(classIds)('%s', (classId) => {
  it('is still recognized in a run with any relics', () => {
    for (const first of relicIds) {
      for (const second of relicIds.filter((id) => id !== first)) {
        const ids: RelicId[] = [first, second]
        const config = applyRelics(createClassConfig('normal', classId), ids)
        const saved = startRun({ runId: 'r', seed: 's', config }).state.config
        expect(getClass(saved)).toBe(classId)
        expect(getRelics(saved)).toEqual(ids)
      }
    }
  })
})
