import { createClassConfig } from '@/content/classes'
import type { GameConfig } from '@/engine'
import { getActiveProfile, useProfilesStore } from '@/stores/profiles-store'
import { useSettingsStore } from '@/stores/settings-store'

/** The configuration for the chosen difficulty and the class of the active profile. */
export function createNextRunConfig(): GameConfig {
  const classId = getActiveProfile(useProfilesStore.getState())?.classId ?? 'wanderer'
  return createClassConfig(useSettingsStore.getState().difficulty, classId)
}
