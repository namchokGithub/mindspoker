import { expect, it } from 'vitest'

import { detectLanguage } from './languages'

it('picks the first supported language of the browser', () => {
  expect(detectLanguage(['th-TH', 'en-US'])).toBe('th')
  expect(detectLanguage(['en-GB', 'th'])).toBe('en')
  expect(detectLanguage(['ja-JP', 'TH'])).toBe('th')
})

it('falls back to English', () => {
  expect(detectLanguage(['ja-JP', 'tha'])).toBe('en')
  expect(detectLanguage([])).toBe('en')
})
