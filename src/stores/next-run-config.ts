import { createClassConfig } from '@/content/classes'
import { applyRelics } from '@/content/relics'
import type { GameConfig } from '@/engine'
import { getActiveProfile, useProfilesStore } from '@/stores/profiles-store'
import { useSettingsStore } from '@/stores/settings-store'

/** Uses the chosen difficulty, and the class and relics of the active profile. */
export function createNextRunConfig(): GameConfig {
  const { classId = 'wanderer', relicIds = [] } =
    getActiveProfile(useProfilesStore.getState()) ?? {}
  return applyRelics(createClassConfig(useSettingsStore.getState().difficulty, classId), relicIds)
}
