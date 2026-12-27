import { CircleCheck, CircleX, ScrollText } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { getContract } from '@/content/contracts'
import {
  applyAction,
  getContractDefinition,
  type Contract,
  type GameAction,
  type GameState,
} from '@/engine'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'

const statusIcons = { active: ScrollText, completed: CircleCheck, failed: CircleX }

/** The accepted contract with its rule and result, in one or two short lines. */
export function ContractStatus({ game, contract }: { game: GameState; contract: Contract }) {
  const t = useMessages()
  const { id } = getContract(contract.definitionId)
  const { stake, payout } = getContractDefinition(game.config, id)
  const Icon = statusIcons[contract.status]
  const result = {
    active: t.contract.wins(payout),
    completed: t.contract.completed(payout),
    failed: t.contract.failed(stake),
  }[contract.status]

  return (
    <p
      role="status"
      className={cn(
        '-my-1 flex items-center justify-center gap-1.5 text-center text-sm sm:-my-3',
        contract.status === 'failed' && 'text-muted-foreground',
      )}
    >
      <Icon
        aria-hidden
        className={cn('size-4 shrink-0', contract.status !== 'failed' && 'text-primary')}
      />
      <span className="text-balance">
        <span className="font-semibold">{t.contractNames[id]}</span>: {t.contractRules[id]}{' '}
        <span
          className={cn(
            'font-semibold whitespace-nowrap',
            contract.status !== 'failed' && 'text-primary',
          )}
        >
          {result}
        </span>
      </span>
    </p>
  )
}

interface ContractPanelProps {
  game: GameState
  onAction: (action: GameAction) => void
}

/** Optional contracts for the next round. Accepting one closes the offer. */
export function ContractPanel({ game, onAction }: ContractPanelProps) {
  const t = useMessages()
  if (game.contractOffers.length === 0) return null

  return (
    <section aria-labelledby="contract-heading" className="flex flex-col gap-2">
      <div>
        <h2 id="contract-heading" className="text-lg font-semibold">
          {t.contract.title}
        </h2>
        <p className="text-sm text-muted-foreground">{t.contract.description}</p>
      </div>
      <ul className="grid gap-2 sm:grid-cols-[repeat(auto-fit,minmax(16rem,1fr))]">
        {game.contractOffers.map((definitionId) => {
          const { id } = getContract(definitionId)
          const { stake, payout } = getContractDefinition(game.config, id)
          const accept: GameAction = { type: 'acceptContract', definitionId }
          // The engine decides whether a contract can be accepted.
          const isAllowed = applyAction(game, accept).ok
          return (
            <li
              key={id}
              className="flex items-center justify-between gap-3 rounded-lg border bg-card p-3"
            >
              <div>
                <h3 className="font-medium">{t.contractNames[id]}</h3>
                <p className="text-sm text-muted-foreground">{t.contractRules[id]}</p>
                <p className="font-score text-sm font-bold text-primary tabular-nums">
                  {t.contract.terms(stake, payout)}
                </p>
              </div>
              <Button
                variant="secondary"
                className="h-11 min-w-16 shrink-0"
                aria-label={
                  isAllowed ? t.contract.acceptItem(t.contractNames[id], stake) : undefined
                }
                disabled={!isAllowed}
                onClick={() => onAction(accept)}
              >
                {isAllowed ? t.contract.accept : t.shop.needMoney(stake - game.money)}
              </Button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
