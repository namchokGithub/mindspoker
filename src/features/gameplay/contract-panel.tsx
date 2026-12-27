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
import { StatusButton } from '@/features/gameplay/status-button'
import type { Messages } from '@/i18n/en'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'

const statusIcons = { active: ScrollText, completed: CircleCheck, failed: CircleX }

interface ContractProps {
  game: GameState
  contract: Contract
}

function describeContract({ game, contract }: ContractProps, t: Messages) {
  const { id } = getContract(contract.definitionId)
  const { stake, payout } = getContractDefinition(game.config, id)
  return {
    name: t.contractNames[id],
    rule: t.contractRules[id],
    terms: t.contract.terms(stake, payout),
    result: {
      active: t.contract.wins(payout),
      completed: t.contract.completed(payout),
      failed: t.contract.failed(stake),
    }[contract.status],
  }
}

/** The contract of this round, with its result as soon as it is decided. */
export function ContractStatus(props: ContractProps) {
  const t = useMessages()
  const { name, rule, terms, result } = describeContract(props, t)
  const { status } = props.contract

  return (
    <>
      <StatusButton
        icon={statusIcons[status]}
        title={name}
        detail={result}
        isDimmed={status === 'failed'}
        description={rule}
        className="flex-2"
      >
        <p>{terms}</p>
        {status !== 'active' && <p className="font-semibold">{result}</p>}
      </StatusButton>
      <p role="status" className="sr-only">
        {name}: {result}
      </p>
    </>
  )
}

/** One line for the result of the round. */
export function ContractResult(props: ContractProps) {
  const t = useMessages()
  const { name, result } = describeContract(props, t)
  const { status } = props.contract
  const Icon = statusIcons[status]

  return (
    <p
      className={cn(
        'flex items-center justify-center gap-1.5 font-semibold',
        status === 'failed' ? 'text-muted-foreground' : 'text-gold',
      )}
    >
      <Icon aria-hidden className="size-4 shrink-0" />
      {name}: {result}
    </p>
  )
}

/** The contract that was just accepted for the next round. */
export function AcceptedContract(props: ContractProps) {
  const t = useMessages()
  const { name, rule, result } = describeContract(props, t)

  return (
    <div role="status" className="flex items-center gap-3 rounded-lg panel border-gold p-3">
      <ScrollText aria-hidden className="size-6 shrink-0 text-gold" />
      <div>
        <p className="font-semibold">{name}</p>
        <p className="text-sm text-muted-foreground">{rule}</p>
        <p className="font-score text-sm font-bold text-gold tabular-nums">{result}</p>
      </div>
    </div>
  )
}

interface ContractPanelProps {
  game: GameState
  onAction: (action: GameAction) => void
}

/** Optional contracts for the next round. Accepting one closes the offer. */
export function ContractPanel({ game, onAction }: ContractPanelProps) {
  const t = useMessages()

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
            <li key={id} className="flex items-center justify-between gap-3 rounded-lg panel p-3">
              <div>
                <h3 className="font-medium">{t.contractNames[id]}</h3>
                <p className="text-sm text-muted-foreground">{t.contractRules[id]}</p>
                <p className="font-score text-sm font-bold text-gold tabular-nums">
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
