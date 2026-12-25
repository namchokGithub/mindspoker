import { MiniCards } from '@/components/cards/mini-cards'
import { enhancements } from '@/content/enhancements'
import type { GameState } from '@/engine'
import { groupDeck } from '@/features/gameplay/sort-cards'

/** Shows which cards are left, but never the order they will be drawn in. */
export function DeckView({ game }: { game: GameState }) {
  const special = enhancements.flatMap(({ id, name, description }) => {
    const count = game.deck.filter(({ enhancementId }) => enhancementId === id).length
    return count > 0 ? [{ id, name, description, count }] : []
  })

  return (
    <div className="flex flex-col gap-4">
      {special.length > 0 && (
        <section aria-labelledby="deck-special">
          <h3 id="deck-special" className="font-semibold">
            Special cards
          </h3>
          <ul>
            {special.map(({ id, name, description, count }) => (
              <li key={id}>
                {count} {name}: <span className="text-muted-foreground">{description}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {groupDeck(game.deck).map(({ group, cards }) => {
        const left = cards.filter(({ id }) => game.drawPile.includes(id)).map(({ id }) => id)
        return (
          <section key={group} aria-labelledby={`deck-${group}`} className="flex flex-col gap-2">
            <h3 id={`deck-${group}`} className="font-semibold">
              <span className="capitalize">{group}</span>
              <span className="font-normal text-muted-foreground">
                , {left.length} of {cards.length} left
              </span>
            </h3>
            <MiniCards cards={cards} highlightedCardIds={left} />
          </section>
        )
      })}
    </div>
  )
}
