import { createCardPicture } from '@/components/cards/card-pictures'

const CARD_COUNT = 8
/** In milliseconds. */
const RIFFLE_DURATION = 650
const RIFFLE_COUNT = 2

/** Offsets are parts of the card. There is less room on the right, at the edge of the table. */
const packets = [
  { x: -68, angle: -9 },
  { x: 14, angle: 7 },
]

/**
 * Riffles loose cards above a pile: they split into two packets, which fall back into each other one
 * card at a time. The layer must be as large as a card.
 */
export function playShuffle(layer: HTMLElement) {
  for (let index = 0; index < CARD_COUNT; index++) {
    const { x, angle } = packets[index % packets.length]
    const height = index * -1.5
    const rest = { translate: `0 ${height}%`, rotate: '0deg' }
    const apart = { translate: `${x}% ${height}%`, rotate: `${angle}deg` }
    // The lowest card falls first.
    const leaves = 0.32 + (index / CARD_COUNT) * 0.4

    const card = createCardPicture('back')
    card.draggable = false
    card.className = 'absolute inset-0 size-full rounded-card shadow-md'
    layer.append(card)
    const animation = card.animate(
      [
        { ...rest, offset: 0, easing: 'ease-out' },
        { ...apart, offset: 0.26 },
        { ...apart, offset: leaves, easing: 'ease-in-out' },
        {
          translate: `${x * 0.4}% ${height - 10}%`,
          rotate: `${angle * 0.4}deg`,
          offset: leaves + 0.12,
        },
        { ...rest, offset: leaves + 0.24 },
        { ...rest, offset: 1 },
      ],
      { duration: RIFFLE_DURATION, iterations: RIFFLE_COUNT },
    )
    animation.onfinish = () => card.remove()
    animation.oncancel = () => card.remove()
  }
}
