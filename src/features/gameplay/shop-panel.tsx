import { RefreshCw } from 'lucide-react'
import { useRef } from 'react'

import { CardFace } from '@/components/cards/card-face'
import { Button } from '@/components/ui/button'
import { applyAction, type GameAction, type GameState, type Shop } from '@/engine'
import { describeReward } from '@/features/gameplay/describe-reward'
import { RemoveCardDialog } from '@/features/gameplay/remove-card-dialog'

interface ShopPanelProps {
  game: GameState
  shop: Shop
  onAction: (action: GameAction) => void
}

export function ShopPanel({ game, shop, onAction }: ShopPanelProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  // The engine decides whether an action is allowed, so the rules stay in one place.
  const canDo = (action: GameAction) => applyAction(game, action).ok
  const getLabel = (action: GameAction, label: string, price: number) =>
    canDo(action) ? label : `Need $${price - game.money} more`

  const reroll: GameAction = { type: 'rerollShop' }

  return (
    <section aria-labelledby="shop-heading" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2
          ref={headingRef}
          id="shop-heading"
          tabIndex={-1}
          className="text-lg font-semibold outline-none"
        >
          Shop
        </h2>
        <p aria-live="polite" className="font-semibold text-primary tabular-nums">
          Money: ${game.money}
        </p>
      </div>

      <ul className="grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {shop.items.map(({ reward, price, sold }, itemIndex) => {
          const { kind, name, description } = describeReward(reward, game)
          const buy: GameAction = { type: 'buyItem', itemIndex }
          return (
            <li
              key={itemIndex}
              className="flex min-h-28 flex-col justify-between gap-3 rounded-lg border bg-card p-3"
            >
              {sold ? (
                <p className="m-auto text-muted-foreground">Sold</p>
              ) : (
                <>
                  <div className="flex gap-3 sm:flex-col sm:gap-2">
                    <div className="flex-1">
                      <p className="flex justify-between text-xs text-primary">
                        {kind}
                        <span className="text-sm font-semibold tabular-nums">${price}</span>
                      </p>
                      <h3 className="font-medium">{name}</h3>
                      <p className="text-sm text-muted-foreground">{description}</p>
                    </div>
                    {reward.type === 'card' && (
                      <div className="w-14 max-sm:order-first">
                        <CardFace card={reward} />
                      </div>
                    )}
                  </div>
                  <Button
                    variant="secondary"
                    className="h-11"
                    aria-label={canDo(buy) ? `Buy ${name} for $${price}` : undefined}
                    disabled={!canDo(buy)}
                    onClick={() => onAction(buy)}
                  >
                    {getLabel(buy, 'Buy', price)}
                  </Button>
                </>
              )}
            </li>
          )
        })}
      </ul>

      <div className="flex flex-wrap justify-center gap-2">
        <Button
          variant="outline"
          className="h-11 px-6"
          disabled={!canDo(reroll)}
          onClick={() => onAction(reroll)}
        >
          <RefreshCw />
          New items for ${shop.rerollPrice}
          {!canDo(reroll) && ` (${getLabel(reroll, '', shop.rerollPrice).toLowerCase()})`}
        </Button>
        <RemoveCardDialog
          game={game}
          shop={shop}
          onAction={onAction}
          fallbackFocusRef={headingRef}
        />
      </div>
    </section>
  )
}
