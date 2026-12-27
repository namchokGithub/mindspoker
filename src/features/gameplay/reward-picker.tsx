import { useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { getContract } from '@/content/contracts'
import { getOpponent } from '@/content/opponents'
import {
  getContractDefinition,
  getOpponentDefinition,
  getRoundMoney,
  type GameState,
} from '@/engine'
import { describeReward } from '@/features/gameplay/describe-reward'
import { useMessages } from '@/i18n/use-messages'
import { formatNumber } from '@/lib/format-number'
import { cn } from '@/lib/utils'

interface RewardPickerProps {
  game: GameState
  /** Null skips the reward. */
  onChoose: (optionIndex: number | null) => void
}

/**
 * Selecting and confirming are separate, so a rapid tap cannot take a reward by accident.
 * The dialog closes only by taking or skipping, because the engine waits for a choice.
 */
export function RewardPicker({ game, onChoose }: RewardPickerProps) {
  const t = useMessages()
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const { config, contract, opponent } = game
  const headingRef = useRef<HTMLHeadingElement>(null)

  return (
    <Dialog open>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl"
        onEscapeKeyDown={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          headingRef.current?.focus()
        }}
        // The Next round button takes the focus.
        onCloseAutoFocus={(event) => event.preventDefault()}
      >
        <div className="flex flex-col gap-1 text-center">
          <DialogTitle ref={headingRef} tabIndex={-1} className="text-lg outline-none">
            {t.reward.title}
          </DialogTitle>
          <DialogDescription>
            {t.reward.summary(game.round, formatNumber(game.score))}
            {getRoundMoney(game) > 0 && ` ${t.reward.earned(getRoundMoney(game))}`}
          </DialogDescription>
          {opponent && (
            <p className="text-sm font-semibold text-primary">
              {t.opponent.beaten(
                t.opponentNames[getOpponent(opponent.definitionId).id],
                getOpponentDefinition(config, opponent.definitionId).money,
              )}
            </p>
          )}
          {contract && (
            <p
              className={cn(
                'text-sm font-semibold',
                contract.status === 'completed' ? 'text-primary' : 'text-muted-foreground',
              )}
            >
              {t.contractNames[getContract(contract.definitionId).id]}:{' '}
              {contract.status === 'completed'
                ? t.contract.completed(getContractDefinition(config, contract.definitionId).payout)
                : t.contract.failed(getContractDefinition(config, contract.definitionId).stake)}
            </p>
          )}
        </div>
        <div
          className={cn(
            'grid w-full gap-2',
            game.rewardOptions.length === 4 ? 'sm:grid-cols-2' : 'sm:grid-cols-3',
          )}
        >
          {game.rewardOptions.map((reward, index) => {
            const { kind, name, description } = describeReward(reward, game, t)
            return (
              <button
                key={name}
                type="button"
                aria-pressed={index === selectedIndex}
                onClick={() => setSelectedIndex(index)}
                className={cn(
                  'min-h-11 cursor-pointer rounded-lg border bg-card p-3 text-left transition-colors outline-none hover:border-primary/60 hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring active:scale-[0.98] motion-reduce:transition-none',
                  index === selectedIndex && 'border-primary ring-2 ring-primary',
                )}
              >
                <span className="block text-xs text-primary">{kind}</span>
                <span className="block font-medium">{name}</span>
                <span className="block text-sm text-muted-foreground">{description}</span>
              </button>
            )
          })}
        </div>
        <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-2">
          <Button
            className="h-11"
            disabled={selectedIndex === null}
            onClick={() => onChoose(selectedIndex)}
          >
            {selectedIndex === null ? t.reward.selectOne : t.reward.take}
          </Button>
          <Button variant="outline" className="h-11" onClick={() => onChoose(null)}>
            {t.reward.skip}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
