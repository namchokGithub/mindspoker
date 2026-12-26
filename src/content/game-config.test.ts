import { expect, it } from 'vitest'

import { createGameConfig } from './game-config'

it('changes only the target scores between difficulties', () => {
  const configs = (['easy', 'normal', 'hard'] as const).map(createGameConfig)

  for (const [index, harder] of configs.slice(1).entries()) {
    const easier = configs[index]
    expect(harder).toEqual({ ...easier, rounds: harder.rounds })
    expect(harder.rounds).toHaveLength(easier.rounds.length)
    harder.rounds.forEach(({ targetScore }, round) => {
      expect(targetScore).toBeGreaterThan(easier.rounds[round].targetScore)
    })
  }
})
