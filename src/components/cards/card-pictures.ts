import type { CourtRank } from '@/components/cards/card-layout'
import type { Suit } from '@/engine'

/** The slime of a court card has the color of its suit. */
export type CardPicture = `${CourtRank}-${Suit}` | 'A' | 'back'

const pictures: CardPicture[] = [
  ...(['J', 'Q', 'K'] as const).flatMap((rank) =>
    (['spades', 'hearts', 'clubs', 'diamonds'] as const).map((suit) => `${rank}-${suit}` as const),
  ),
  'A',
  'back',
]

export const getCardPictureUrl = (picture: CardPicture) =>
  `${import.meta.env.BASE_URL}images/cards/${picture}.webp`

const loaded: HTMLImageElement[] = []

/** Loads all pictures when a page with cards opens, so no card is drawn without its picture. */
export function prepareCardPictures() {
  if (loaded.length > 0) return
  for (const picture of pictures) {
    const image = new Image()
    image.src = getCardPictureUrl(picture)
    loaded.push(image)
  }
}

/** A picture for an animation, which needs it at once. */
export function createCardPicture(picture: CardPicture): HTMLImageElement {
  const image = new Image()
  image.decoding = 'sync'
  image.alt = ''
  image.src = getCardPictureUrl(picture)
  return image
}
