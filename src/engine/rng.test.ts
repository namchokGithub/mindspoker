import { describe, expect, it } from 'vitest'

import { createRngState, shuffle } from './rng'

const items = Array.from({ length: 52 }, (_, index) => index)

describe('createRngState', () => {
  it('depends only on the seed', () => {
    expect(createRngState('a', 'shuffle')).toEqual(createRngState('a', 'shuffle'))
    expect(createRngState('a', 'shuffle')).not.toEqual(createRngState('b', 'shuffle'))
  })
})

describe('shuffle', () => {
  // A failure here means existing seeds and replays give different results.
  // If that is intended, increase the engine version.
  it('keeps its pinned output', () => {
    const rng = createRngState('mindspoker', 'shuffle')
    expect(rng).toEqual([2158640605, 1579637654, 1454265734, 3612285771])

    expect(shuffle(items.slice(0, 10), rng)).toEqual({
      items: [0, 6, 8, 5, 1, 3, 9, 4, 2, 7],
      rng: [61025696, 3409523752, 1483733449, 3612285780],
    })
  })

  it('changes with the seed and with the RNG state', () => {
    const first = shuffle(items, createRngState('a', 'shuffle'))

    expect(shuffle(items, createRngState('b', 'shuffle')).items).not.toEqual(first.items)
    expect(shuffle(items, first.rng).items).not.toEqual(first.items)
  })

  it('keeps every item exactly once', () => {
    const { items: shuffled } = shuffle(items, createRngState('a', 'shuffle'))

    expect(shuffled.toSorted((a, b) => a - b)).toEqual(items)
  })

  it('does not change its inputs', () => {
    const frozenItems = Object.freeze([...items])
    const rng = createRngState('a', 'shuffle')
    const rngBefore = [...rng]

    shuffle(frozenItems, rng)

    expect(frozenItems).toEqual(items)
    expect(rng).toEqual(rngBefore)
  })

  it('puts each item in each position about equally often', () => {
    const runs = 6000
    const counts = Array.from({ length: 4 }, () => [0, 0, 0, 0])
    let rng = createRngState('distribution', 'shuffle')
    for (let run = 0; run < runs; run++) {
      const result = shuffle([0, 1, 2, 3], rng)
      rng = result.rng
      result.items.forEach((item, position) => counts[item][position]++)
    }

    for (const count of counts.flat()) {
      expect(Math.abs(count - runs / 4)).toBeLessThan(150)
    }
  })

  it('handles empty and single-item lists', () => {
    const rng = createRngState('a', 'shuffle')

    expect(shuffle([], rng)).toEqual({ items: [], rng })
    expect(shuffle(['only'], rng)).toEqual({ items: ['only'], rng })
  })
})
