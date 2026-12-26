import { describe, expect, it } from 'vitest'

import { startRun } from '@/engine'
import { playCheckedRun } from '@/engine/testing'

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
    rules: { handSize: 7 },
    playsPerRound: normal.playsPerRound - 1,
  })
  config.contractDefinitions.forEach(({ payout }, index) =>
    expect(payout).toBe(normal.contractDefinitions[index].payout + 3),
  )
  // Relics can only be bought with coins.
  expect(config.rewardPool).toEqual(normal.rewardPool)
})

it('changes something with every relic', () => {
  for (const id of relicIds) expect(relics[id].effects ?? relics[id].change).toBeDefined()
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
