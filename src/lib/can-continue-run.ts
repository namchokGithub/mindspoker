import { applyAction, type GameState } from '@/engine'

/** True when the player can go on with this run, including a won run that has an endless mode. */
export function canContinueRun(game: GameState | null): game is GameState {
  return (
    game !== null &&
    (game.status === 'playing' ||
      game.status === 'roundWon' ||
      applyAction(game, { type: 'continueRun' }).ok)
  )
}
