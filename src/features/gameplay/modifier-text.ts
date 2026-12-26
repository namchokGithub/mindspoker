import { getModifier } from '@/content/modifiers'
import { isRelicId } from '@/content/relics'
import type { Messages } from '@/i18n/en'

/** Works for relics too, because a run keeps them with its modifiers. */
export function getModifierName(definitionId: string, t: Messages): string {
  return isRelicId(definitionId)
    ? t.relicNames[definitionId]
    : t.modifierNames[getModifier(definitionId).id]
}

export function getModifierDescription(definitionId: string, t: Messages): string {
  return isRelicId(definitionId)
    ? t.relicDescriptions[definitionId]
    : t.modifierDescriptions[getModifier(definitionId).id]
}
