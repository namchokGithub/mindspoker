import { expect, it } from 'vitest'

import { createGameConfig } from './game-config'

it('changes only the target scores between difficulties', () => {
  const easy = createGameConfig('easy')
  const normal = createGameConfig('normal')

  expect(normal).toEqual({ ...easy, rounds: normal.rounds })
  expect(normal.rounds).toHaveLength(easy.rounds.length)
  normal.rounds.forEach(({ targetScore }, index) => {
    expect(targetScore).toBeGreaterThan(easy.rounds[index].targetScore)
  })
})
