import { MiniCards } from '@/components/cards/mini-cards'
import { enhancements } from '@/content/enhancements'
import { evolutions } from '@/content/evolutions'
import type { Card, GameState } from '@/engine'
import { groupDeck } from '@/features/gameplay/sort-cards'
import { useMessages } from '@/i18n/use-messages'

/** Shows which cards are left, but never the order they will be drawn in. */
export function DeckView({ game }: { game: GameState }) {
  const t = useMessages()
  const count = (isIncluded: (card: Card) => boolean) => game.deck.filter(isIncluded).length
  const summaries = [
    {
      id: 'deck-special',
      title: t.deck.specialCards,
      kinds: enhancements.map(({ id }) => ({
        id,
        name: t.enhancementNames[id],
        description: t.enhancementDescriptions[id],
        count: count((card) => card.enhancementId === id),
      })),
    },
    {
      id: 'deck-evolved',
      title: t.deck.evolvedCards,
      kinds: evolutions.map(({ id }) => ({
        id,
        name: t.evolutionNames[id],
        description: t.evolutionDescriptions[id],
        count: count((card) => card.evolutionId === id),
      })),
    },
  ].map((summary) => ({ ...summary, kinds: summary.kinds.filter(({ count }) => count > 0) }))

  return (
    <div className="flex flex-col gap-4">
      {summaries.map(
        ({ id, title, kinds }) =>
          kinds.length > 0 && (
            <section key={id} aria-labelledby={id}>
              <h3 id={id} className="font-semibold">
                {title}
              </h3>
              <ul>
                {kinds.map(({ id, name, description, count }) => (
                  <li key={id}>
                    {count} {name}: <span className="text-muted-foreground">{description}</span>
                  </li>
                ))}
              </ul>
            </section>
          ),
      )}
      {groupDeck(game.deck).map(({ group, cards }) => {
        const left = cards.filter(({ id }) => game.drawPile.includes(id)).map(({ id }) => id)
        return (
          <section key={group} aria-labelledby={`deck-${group}`} className="flex flex-col gap-2">
            <h3 id={`deck-${group}`} className="font-semibold">
              <span className="capitalize">
                {group === 'wild' ? t.enhancementNames.wild : t.suits[group]}
              </span>
              <span className="font-normal text-muted-foreground">
                {t.deck.leftSuffix(left.length, cards.length)}
              </span>
            </h3>
            <MiniCards cards={cards} highlightedCardIds={left} />
          </section>
        )
      })}
    </div>
  )
}
