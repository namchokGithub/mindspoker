import { DialogDescription } from '@/components/ui/dialog'
import { getRoundMoney } from '@/engine'
import { ContractResult } from '@/features/gameplay/contract-panel'
import { OpponentBeaten } from '@/features/gameplay/opponent-panel'
import { QuestList } from '@/features/gameplay/quest-notice'
import type { OverlayProps } from '@/features/gameplay/stage-overlay'
import { useMessages } from '@/i18n/use-messages'
import { formatNumber } from '@/lib/format-number'

/** The score of the round that just ended, and everything it paid. */
export function RoundResults({ game, questResults }: Pick<OverlayProps, 'game' | 'questResults'>) {
  const t = useMessages()
  const { status, round, score, targetScore, contract, opponent } = game
  const isWon = status !== 'runLost'
  // The last round of a run pays nothing, unless the run continues.
  const money = status === 'roundWon' ? getRoundMoney(game) : 0

  return (
    <div className="flex flex-col gap-1.5 text-base">
      <DialogDescription className="text-base text-foreground">
        {t.result.summary(formatNumber(score), formatNumber(targetScore), round)}
      </DialogDescription>
      {status !== 'roundWon' && (
        <p className="text-muted-foreground">{t.result.roundsWon(isWon ? round : round - 1)}</p>
      )}
      {money > 0 && <p className="font-semibold text-gold">{t.result.earned(money)}</p>}
      {isWon && opponent && <OpponentBeaten game={game} />}
      {contract && contract.status !== 'active' && (
        <ContractResult game={game} contract={contract} />
      )}
      {questResults && (
        <div className="mx-auto mt-1 w-full max-w-md rounded-lg border border-gold/50 bg-background/60 px-3 py-2">
          <QuestList {...questResults} />
        </div>
      )}
    </div>
  )
}
