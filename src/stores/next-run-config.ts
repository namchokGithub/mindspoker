import { createClassConfig } from '@/content/classes'
import { applyRelics } from '@/content/relics'
import type { GameConfig } from '@/engine'
import { getActiveProfile, getUsedRelicIds, useProfilesStore } from '@/stores/profiles-store'
import { useSettingsStore } from '@/stores/settings-store'

/** Uses the chosen difficulty, and the class and relics of the active profile. */
export function createNextRunConfig(): GameConfig {
  const profile = getActiveProfile(useProfilesStore.getState())
  const { difficulty } = useSettingsStore.getState()
  return applyRelics(
    createClassConfig(difficulty, profile?.classId ?? 'wanderer'),
    profile ? getUsedRelicIds(profile) : [],
  )
}
