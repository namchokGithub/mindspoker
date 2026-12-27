import type { GameState } from '@/engine'

/** What the gameplay page shows. The engine has fewer states, because it does not wait for the UI. */
export type StagePhase =
  'playing' | 'scoring' | 'victory' | 'reward' | 'shop' | 'runWon' | 'runLost'

interface Presentation {
  /** The scoring steps of the last play are being shown. */
  isAnimating: boolean
  /** Also true after a reload, when there is no win to celebrate. */
  hasSeenVictory: boolean
}

export function getStagePhase(
  { status, rewardOptions }: Pick<GameState, 'status' | 'rewardOptions'>,
  { isAnimating, hasSeenVictory }: Presentation,
): StagePhase {
  if (isAnimating) return 'scoring'
  if (status !== 'roundWon') return status
  if (!hasSeenVictory) return 'victory'
  return rewardOptions.length > 0 ? 'reward' : 'shop'
}
