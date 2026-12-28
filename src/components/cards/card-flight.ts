import type { CardEffects } from '@/components/scene/card-effects-layer'

/** In seconds. */
export const FLIGHT_DURATION = 0.38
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
 * Moves a card from another place on the screen to its own, where it already is in the layout. Golden
 * stars fall from it on its way.
 */
export function flyFrom(
  element: HTMLElement,
  from: DOMRect,
  delay: number,
  effects: CardEffects | null,
): Animation {
  const to = element.getBoundingClientRect()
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
