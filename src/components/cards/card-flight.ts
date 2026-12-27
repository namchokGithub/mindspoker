import { animate } from 'motion/react'

/** In seconds. */
export const FLIGHT_DURATION = 0.3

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

/** Moves an element from another place on the screen to its own, where it already is in the layout. */
export function flyFrom(element: HTMLElement, from: DOMRect, delay: number) {
  const to = element.getBoundingClientRect()
  return animate(
    element,
    {
      x: [from.x + from.width / 2 - to.x - to.width / 2, 0],
      y: [from.y + from.height / 2 - to.y - to.height / 2, 0],
      scale: [Math.min(from.width / to.width, from.height / to.height), 1],
    },
    { duration: FLIGHT_DURATION, delay, ease: [0.2, 0.7, 0.3, 1] },
  )
}
