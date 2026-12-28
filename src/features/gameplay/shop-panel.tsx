import { RefreshCw } from 'lucide-react'
import type { RefObject } from 'react'

import { CardFace } from '@/components/cards/card-face'
import { Button } from '@/components/ui/button'
import { applyAction, type GameAction, type GameState, type Shop } from '@/engine'
import { describeReward } from '@/features/gameplay/describe-reward'
import { RemoveCardDialog } from '@/features/gameplay/remove-card-dialog'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'

interface ShopPanelProps {
  game: GameState
  shop: Shop
  onAction: (action: GameAction) => void
  /** Takes the focus after the last card that can be removed. */
  headingRef: RefObject<HTMLElement | null>
}

/** The items for sale, and the other ways to spend money. */
export function ShopPanel({ game, shop, onAction, headingRef }: ShopPanelProps) {
  const t = useMessages()
  // The engine decides whether an action is allowed, so the rules stay in one place.
  const canDo = (action: GameAction) => applyAction(game, action).ok

  const reroll: GameAction = { type: 'rerollShop' }

  return (
    <div className="flex flex-col gap-3">
      {/* Three in a row on wide screens. When two are left, they share the last row. */}
      <ul className="grid gap-2 sm:grid-cols-3 wide:grid-cols-6">
        {shop.items.map(({ reward, price, sold }, itemIndex) => {
          const { kind, name, description } = describeReward(reward, game, t)
          const buy: GameAction = { type: 'buyItem', itemIndex }
          return (
            <li
              key={itemIndex}
              className={cn(
                'flex min-h-28 flex-col justify-between gap-3 rounded-lg panel p-3 wide:col-span-2',
                shop.items.length % 3 === 2 &&
                  itemIndex >= shop.items.length - 2 &&
                  'wide:col-span-3',
              )}
            >
              {sold ? (
                <p className="m-auto text-muted-foreground">{t.shop.sold}</p>
              ) : (
                <>
                  <div className="flex gap-3 sm:below-wide:flex-col sm:below-wide:gap-2">
                    <div className="flex-1">
                      <p className="flex justify-between text-xs text-gold">
                        {kind}
                        <span className="font-score text-sm font-bold tabular-nums">${price}</span>
                      </p>
                      <h3 className="font-medium">{name}</h3>
                      <p className="text-sm text-muted-foreground">{description}</p>
                    </div>
                    {reward.type === 'card' && (
                      <div className="w-14 shrink-0 max-sm:order-first wide:order-first">
                        <CardFace card={reward} />
                      </div>
                    )}
                  </div>
                  <Button
                    variant="secondary"
                    className="h-11"
                    aria-label={canDo(buy) ? t.shop.buyItem(name, price) : undefined}
                    disabled={!canDo(buy)}
                    onClick={() => onAction(buy)}
                  >
                    {canDo(buy) ? t.shop.buy : t.shop.needMoney(price - game.money)}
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
          <RefreshCw aria-hidden />
          {canDo(reroll)
            ? t.shop.newItems(shop.rerollPrice)
            : t.shop.withReason(
                t.shop.newItems(shop.rerollPrice),
                t.shop.needMoney(shop.rerollPrice - game.money),
              )}
        </Button>
        <RemoveCardDialog
          game={game}
          shop={shop}
          onAction={onAction}
          fallbackFocusRef={headingRef}
        />
      </div>
    </div>
  )
}
