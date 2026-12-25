import { expect, it } from 'vitest'

import { restoreRecords } from './records-save'

it('restores complete records and ignores damaged ones', () => {
  expect(restoreRecords({ easy: 9, normal: 0 })).toEqual({ easy: 9, normal: 0 })
  for (const value of [undefined, 'text', { easy: 9 }, { easy: -1, normal: 0 }]) {
    expect(restoreRecords(value)).toBeNull()
  }
  expect(restoreRecords({ easy: 1.5, normal: 0 })).toBeNull()
})
