import { matches } from './effects'
import { shuffle } from './rng'
import { getTargetScore } from './rules'
import type { GameConfig, GameState, OpponentDefinition, OpponentState, RngState } from './types'

export function getOpponentDefinition(config: GameConfig, id: string): OpponentDefinition {
  const definition = config.opponentDefinitions.find((item) => item.id === id)
  if (!definition) throw new Error(`Unknown opponent definition: ${id}`)
  return definition
}

/** Definition IDs that can appear in a round. */
function getOpponentPool(config: GameConfig, round: number): string[] {
  const { rounds, opponentDefinitions, endlessOpponentInterval } = config
  if (round <= rounds.length) return rounds[round - 1].opponentIds ?? []
  const hasOpponent = endlessOpponentInterval > 0 && round % endlessOpponentInterval === 0
  return hasOpponent ? opponentDefinitions.map(({ id }) => id) : []
}

export function pickOpponent(
  config: GameConfig,
  round: number,
  rng: RngState,
): { id: string | null; rng: RngState } {
  const pool = getOpponentPool(config, round)
  if (pool.length === 0) return { id: null, rng }
  const shuffled = shuffle(pool, rng)
  return { id: shuffled.items[0], rng: shuffled.rng }
}

/** The cards come from a full deck, so the deck of the player never changes them. */
export function createOpponent(
  config: GameConfig,
  definitionId: string,
  rng: RngState,
): { opponent: OpponentState; rng: RngState } {
  const cards = shuffle(config.deck, rng)
  return {
    opponent: {
      definitionId,
      // The last play wins or loses the round, so it never reveals a card.
      hiddenCards: cards.items.slice(0, config.playsPerRound - 1),
      revealedCards: [],
    },
    rng: cards.rng,
  }
}

/** The amount added to the target for each card that matches. */
export function getRaise({ config, round }: Pick<GameState, 'config' | 'round'>, id: string) {
  const { raisePercent } = getOpponentDefinition(config, id)
  return Math.round((getTargetScore(config, round) * raisePercent) / 100)
}

/** The target when every hidden card that can still be revealed raises it. */
export function getMaxTargetScore(state: GameState): number {
  const { opponent, targetScore } = state
  if (!opponent) return targetScore
  const raise = getRaise(state, opponent.definitionId)
  return Math.min(targetScore + raise * opponent.hiddenCards.length, Number.MAX_SAFE_INTEGER)
}

/** Reveals the next card. Expects an opponent with a hidden card. */
export function revealCard(state: GameState) {
  const { config, targetScore } = state
  const opponent = state.opponent!
  const [card, ...hiddenCards] = opponent.hiddenCards
  const { raisedBy } = getOpponentDefinition(config, opponent.definitionId)
  const isRaise = matches([raisedBy], { card }, config)
  const raise = isRaise ? getRaise(state, opponent.definitionId) : 0
  const revealed = { ...card, isRaise }
  return {
    revealed,
    opponent: {
      ...opponent,
      hiddenCards,
      revealedCards: [...opponent.revealedCards, revealed],
    } satisfies OpponentState,
    targetScore: Math.min(targetScore + raise, Number.MAX_SAFE_INTEGER),
  }
}
