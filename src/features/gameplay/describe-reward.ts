import { getCardName } from '@/components/cards/card-name'
import { getEnhancement } from '@/content/enhancements'
import { getModifier } from '@/content/modifiers'
import { getHandBase, type GameState, type Reward } from '@/engine'
import { handLabels } from '@/features/gameplay/labels'

interface RewardDescription {
  kind: string
  name: string
  description: string
}

/** Describes what the player gets by taking or buying this now. */
export function describeReward(reward: Reward, game: GameState): RewardDescription {
  if (reward.type === 'modifier') {
    const { name, description } = getModifier(reward.definitionId)
    return { kind: 'Modifier', name, description }
  }

  if (reward.type === 'card') {
    const { description } = getEnhancement(reward.enhancementId)
    return { kind: 'Special card', name: getCardName(reward), description }
  }

  const { handType } = reward
  const before = getHandBase(game, handType)
  const handLevels = { ...game.handLevels, [handType]: before.level + 1 }
  const after = getHandBase({ ...game, handLevels }, handType)
  return {
    kind: 'Hand level',
    name: `${handLabels[handType]}: level ${after.level}`,
    description: `Base score goes from ${before.chips} × ${before.multiplier} to ${after.chips} × ${after.multiplier}.`,
  }
}
