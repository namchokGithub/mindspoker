import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { getChallenge } from '@/content/challenges'
import { AcceptedContract, ContractPanel } from '@/features/gameplay/contract-panel'
import { ModifierBar } from '@/features/gameplay/modifier-bar'
import { NextOpponent } from '@/features/gameplay/opponent-panel'
import { RunHeader } from '@/features/gameplay/run-header'
import { ShopPanel } from '@/features/gameplay/shop-panel'
import type { OverlayProps } from '@/features/gameplay/stage-overlay'
import { useFocusOnMount } from '@/features/gameplay/use-focus-on-mount'
import { useMessages } from '@/i18n/use-messages'

/** Everything the player can prepare before the next round. */
export function ShopOverlay({ game, onAction }: OverlayProps) {
  const t = useMessages()
  const headingRef = useFocusOnMount<HTMLHeadingElement>()
  const { shop, nextOpponentId, contract, contractOffers, modifiers } = game
  const challengeId = getChallenge(game.config)

  return (
    <>
      <RunHeader game={game} hasMenuLink={false}>
        <DialogTitle
          ref={headingRef}
          tabIndex={-1}
          className="text-base leading-tight outline-none sm:text-xl"
        >
          {shop ? t.shop.title : t.shop.closedTitle}
        </DialogTitle>
        <DialogDescription
          aria-live="polite"
          className="font-score leading-tight font-bold text-gold tabular-nums"
        >
          {t.game.money}: ${game.money}
        </DialogDescription>
      </RunHeader>

      {/* On wide screens, the items are on the left and the rest is on the right. */}
      <div className="-mx-2 grid flex-1 content-start gap-4 overflow-y-auto px-2 py-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:grid-rows-[auto_auto_1fr] lg:gap-x-6 lg:*:col-start-2">
        {nextOpponentId && <NextOpponent game={game} definitionId={nextOpponentId} />}
        <div className="lg:col-start-1! lg:row-span-3 lg:row-start-1">
          {shop ? (
            <ShopPanel game={game} shop={shop} onAction={onAction} headingRef={headingRef} />
          ) : (
            challengeId && (
              <p className="text-center text-muted-foreground">{t.challengeRules[challengeId]}</p>
            )
          )}
        </div>
        {contractOffers.length > 0 && <ContractPanel game={game} onAction={onAction} />}
        {contract?.status === 'active' && <AcceptedContract game={game} contract={contract} />}
        {modifiers.length > 0 && (
          <div className="flex min-w-0 flex-col gap-2">
            <h2 className="text-lg font-semibold">{t.modifierBar.label}</h2>
            <ModifierBar
              canReorder
              modifiers={modifiers}
              onReorder={(modifierIds) => onAction({ type: 'reorderModifiers', modifierIds })}
            />
          </div>
        )}
      </div>

      <div className="mx-auto flex w-full max-w-xl gap-2">
        <Button asChild variant="outline" className="h-11 px-4 sm:px-6">
          <Link to="/">
            <ArrowLeft aria-hidden />
            {t.backToMenu}
          </Link>
        </Button>
        <Button className="h-11 flex-1" onClick={() => onAction({ type: 'nextRound' })}>
          {t.game.nextRound}
        </Button>
      </div>
    </>
  )
}
