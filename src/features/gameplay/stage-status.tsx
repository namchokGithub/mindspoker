import { getChallenge } from '@/content/challenges'
import { getClass } from '@/content/classes'
import type { Contract, GameState, OpponentState } from '@/engine'
import { ContractStatus } from '@/features/gameplay/contract-panel'
import { OpponentStatus } from '@/features/gameplay/opponent-panel'
import type { Messages } from '@/i18n/en'
import { useMessages } from '@/i18n/use-messages'

interface StageStatusProps {
  game: GameState
  /** The parts of the opponent and the contract that the player may see now. */
  opponent: OpponentState | null
  contract: Contract | null
}

/** Who the player sits against and what they bet, or else the special rule of the run. */
export function StageStatus({ game, opponent, contract }: StageStatusProps) {
  const t = useMessages()

  if (opponent || contract) {
    return (
      <div className="flex h-full justify-center gap-1.5">
        {opponent && <OpponentStatus game={game} opponent={opponent} />}
        {contract && <ContractStatus game={game} contract={contract} />}
      </div>
    )
  }

  const rule = getRunRule(game, t)
  return (
    rule && (
      <p className="flex h-full items-center justify-center text-center text-xs text-balance text-muted-foreground wide:text-sm">
        <span className="line-clamp-3 rounded-lg bg-background/60 px-2 py-0.5 leading-tight">
          <span className="font-semibold text-gold">{rule.name}</span>: {rule.text}
        </span>
      </p>
    )
  )
}

function getRunRule({ config }: GameState, t: Messages): { name: string; text: string } | null {
  const challengeId = getChallenge(config)
  if (challengeId)
    return { name: t.challengeNames[challengeId], text: t.challengeRules[challengeId] }
  const classId = getClass(config)
  // The first class changes nothing.
  if (!classId || classId === 'wanderer') return null
  return { name: t.classNames[classId], text: t.classRules[classId] }
}
