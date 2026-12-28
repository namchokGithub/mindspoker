import { createCardPicture } from '@/components/cards/card-pictures'
import type { CardEffects } from '@/components/scene/card-effects-layer'

/** In seconds. */
export const FLIGHT_DURATION = 0.45
/** In seconds. Played cards wait for the flash of the play button before they leave. */
export const LAUNCH_DELAY = 0.1
/** In seconds, between two cards that leave one after another. */
export const FLIGHT_INTERVAL = 0.05

/** The places of cards on the screen, by the id of the card. */
export type CardPlaces = Map<string, DOMRect>

/** Finds the elements with a `data-card-id`. */
export function getCardElements(container: HTMLElement | null, cardIds: string[]): HTMLElement[] {
  const elements = container?.querySelectorAll<HTMLElement>('[data-card-id]') ?? []
  return [...elements].filter(({ dataset }) => cardIds.includes(dataset.cardId!))
}

export const getCardPlaces = (container: HTMLElement | null, cardIds: string[]): CardPlaces =>
  new Map(
    getCardElements(container, cardIds).map((element) => [
      element.dataset.cardId!,
      element.getBoundingClientRect(),
    ]),
  )

/**
 * How a card turns. It goes from one angle to the next in equal times, and slows down at each.
 * `back` is the part of the time that shows the back of the card, which starts and ends when the
 * card is seen from its side. `share` is the part of a
 * flight that the turn takes. A card is fast at first, so it is near its place early.
 */
const turns = {
  /** From the back to the face, before the card arrives in the hand. */
  reveal: { angles: [180, 0], back: [0, 0.5], share: 0.7 },
  /** Once around, so the back is only seen in the middle. */
  spin: { angles: [0, 360], back: [0.346, 0.654], share: 0.85 },
  /** Waits with the back in front, so the look can change unseen even when a frame comes late. */
  change: { angles: [0, 180, 180, 360], back: [1 / 6, 5 / 6], share: 1 },
  /** Only leans on its way, so the card can be read all the time. */
  lean: { angles: [0, 24, 0], back: null, share: 0.85 },
} as const

/** When a new card shows its face, in seconds after it leaves the pile. */
export const REVEAL_TIME = (FLIGHT_DURATION * turns.reveal.share) / 2

export type CardTurn = keyof typeof turns

/** Turns the face of a card in place. Both times are in seconds. */
export function turnCard(element: HTMLElement, turn: CardTurn, delay: number, duration: number) {
  const face = element.querySelector<HTMLElement>('[data-card-face]')
  if (!face) return
  const { angles, back } = turns[turn]
  const timing: KeyframeAnimationOptions = {
    duration: duration * 1000,
    delay: delay * 1000,
    fill: 'backwards',
  }
  const perspective = face.offsetWidth * 5
  const flip = face.animate(
    angles.map((angle) => ({
      transform: `perspective(${perspective}px) rotateY(${angle}deg)`,
      easing: 'ease-in-out',
    })),
    timing,
  )
  if (!back) return

  const picture = createCardPicture('back')
  // Mirrored, because it is seen from behind.
  picture.className = 'absolute inset-0 size-full -scale-x-100 opacity-0'
  face.append(picture)
  const [start, end] = back
  picture.animate(
    [
      { opacity: start === 0 ? 1 : 0, offset: 0 },
      { opacity: start === 0 ? 1 : 0, offset: start },
      { opacity: 1, offset: start },
      { opacity: 1, offset: end },
      { opacity: 0, offset: end },
      { opacity: 0, offset: 1 },
    ],
    timing,
  )
  const remove = () => picture.remove()
  flip.onfinish = remove
  flip.oncancel = remove
}

/**
 * Moves a card from another place on the screen to its own, where it already is in the layout. Golden
 * stars fall from it on its way. Without a turn, it only slides.
 */
export function flyFrom(
  element: HTMLElement,
  from: DOMRect,
  delay: number,
  turn: CardTurn | null,
  effects: CardEffects | null,
): Animation {
  const to = element.getBoundingClientRect()
  if (turn) turnCard(element, turn, delay, FLIGHT_DURATION * turns[turn].share)
  effects?.trail(from, to, delay)
  const x = from.x + from.width / 2 - to.x - to.width / 2
  const y = from.y + from.height / 2 - to.y - to.height / 2
  const scale = Math.min(from.width / to.width, from.height / to.height)
  // These properties add to the transform, which lifts a card of the hand.
  return element.animate(
    [
      { translate: `${x}px ${y}px`, scale },
      { translate: '0px 0px', scale: 1 },
    ],
    {
      duration: FLIGHT_DURATION * 1000,
      delay: delay * 1000,
      easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)',
      fill: 'backwards',
    },
  )
}
