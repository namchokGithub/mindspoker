import * as z from 'zod/mini'

import { contracts } from '@/content/contracts'
import { enhancements } from '@/content/enhancements'
import { evolutions } from '@/content/evolutions'
import { modifiers } from '@/content/modifiers'
import { opponents } from '@/content/opponents'
import { isRelicId } from '@/content/relics'
import {
  ENGINE_VERSION,
  replayRun,
  type GameAction,
  type GameState,
  type ReplayRecord,
} from '@/engine'

const actionSchema: z.ZodMiniType<GameAction> = z.discriminatedUnion('type', [
  z.object({ type: z.literal('playHand'), cardIds: z.array(z.string()) }),
  z.object({ type: z.literal('discardHand'), cardIds: z.array(z.string()) }),
  z.object({
    type: z.literal('sacrificeHand'),
    cardIds: z.array(z.string()),
    evolvedCardIds: z.array(z.string()),
    evolutionId: z.string(),
  }),
  z.object({ type: z.literal('reorderModifiers'), modifierIds: z.array(z.string()) }),
  z.object({ type: z.literal('chooseReward'), optionIndex: z.nullable(z.number()) }),
  z.object({ type: z.literal('buyItem'), itemIndex: z.number() }),
  z.object({ type: z.literal('rerollShop') }),
  z.object({ type: z.literal('removeCard'), cardId: z.string() }),
  z.object({ type: z.literal('acceptContract'), definitionId: z.string() }),
  z.object({ type: z.literal('nextRound') }),
  z.object({ type: z.literal('continueRun') }),
])

const runSaveSchema = z.object({
  engineVersion: z.literal(ENGINE_VERSION),
  runId: z.string(),
  seed: z.string(),
  // The engine validates the rest of the configuration when it replays the run.
  config: z.custom<ReplayRecord['config']>((value) => typeof value === 'object' && value !== null),
  actions: z.array(actionSchema),
})

export function createRunSave(game: GameState, actions: GameAction[]): ReplayRecord {
  const { runId, seed, config } = game
  return { engineVersion: ENGINE_VERSION, runId, seed, config, actions }
}

/**
 * Rebuilds a run by replaying its actions, so a damaged save can never create an impossible state.
 * Returns null when the save is missing, damaged, or from another version.
 */
export function restoreRun(value: unknown): { game: GameState; actions: GameAction[] } | null {
  const save = runSaveSchema.safeParse(value)
  if (!save.success) return null

  try {
    const { state } = replayRun(save.data)
    const {
      modifierDefinitions,
      enhancementDefinitions,
      evolutionDefinitions,
      contractDefinitions,
      opponentDefinitions,
    } = state.config
    const hasUnknownContent =
      // Relics are saved with the modifiers of the run.
      modifierDefinitions.some(
        ({ id }) => !isRelicId(id) && !modifiers.some((item) => item.id === id),
      ) ||
      enhancementDefinitions.some(({ id }) => !enhancements.some((item) => item.id === id)) ||
      evolutionDefinitions.some(({ id }) => !evolutions.some((item) => item.id === id)) ||
      contractDefinitions.some(({ id }) => !contracts.some((item) => item.id === id)) ||
      opponentDefinitions.some(({ id }) => !opponents.some((item) => item.id === id))
    return hasUnknownContent ? null : { game: state, actions: save.data.actions }
  } catch {
    return null
  }
}
