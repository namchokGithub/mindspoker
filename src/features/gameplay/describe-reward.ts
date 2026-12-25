import { getCardName } from '@/components/cards/card-name'
import { getEnhancement } from '@/content/enhancements'
import { getModifier } from '@/content/modifiers'
import { getHandBase, type GameState, type Reward } from '@/engine'
import type { Messages } from '@/i18n/en'

interface RewardDescription {
  kind: string
  name: string
  description: string
}

/** Describes what the player gets by taking or buying this now. */
export function describeReward(reward: Reward, game: GameState, t: Messages): RewardDescription {
  if (reward.type === 'modifier') {
    const { id } = getModifier(reward.definitionId)
    return {
      kind: t.reward.modifier,
      name: t.modifierNames[id],
      description: t.modifierDescriptions[id],
    }
  }

  if (reward.type === 'card') {
    const { id } = getEnhancement(reward.enhancementId)
    return {
      kind: t.reward.specialCard,
      name: getCardName(reward, t),
      description: t.enhancementDescriptions[id],
    }
  }

  const { handType } = reward
  const before = getHandBase(game, handType)
  const handLevels = { ...game.handLevels, [handType]: before.level + 1 }
  const after = getHandBase({ ...game, handLevels }, handType)
  return {
    kind: t.reward.handLevel,
    name: t.reward.handLevelName(t.handNames[handType], after.level),
    description: t.reward.handLevelDescription(
      `${before.chips} × ${before.multiplier}`,
      `${after.chips} × ${after.multiplier}`,
    ),
  }
}
