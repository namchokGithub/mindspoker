import type { Suit } from '@/engine'

/** Filled suit shapes in a 24 by 24 box, for SVG and canvas drawings. */
export const suitPaths: Record<Suit, string> = {
  spades:
    'M12 1.5C16.8 6.6 22 10.2 22 15a4.9 4.9 0 0 1-8.7 3L15.2 22.5H8.8L10.7 18A4.9 4.9 0 0 1 2 15C2 10.2 7.2 6.6 12 1.5Z',
  hearts: 'M12 22C5.5 16.3 2 12.3 2 8a5.3 5.3 0 0 1 10-2.5A5.3 5.3 0 0 1 22 8c0 4.3-3.5 8.3-10 14Z',
  clubs:
    'M12 1.5a4.9 4.9 0 0 1 4.3 7.3 4.9 4.9 0 1 1-2.9 8.4L15.2 22.5H8.8l1.8-5.3a4.9 4.9 0 1 1-2.9-8.4A4.9 4.9 0 0 1 12 1.5Z',
  diamonds: 'M12 1C14 5.5 17 9 20.5 12 17 15 14 18.5 12 23 10 18.5 7 15 3.5 12 7 9 10 5.5 12 1Z',
}
