import { claimTab } from '@/persistence/claim-tab'
import { deleteEntries, readEntry, writeEntry, type EntryKey } from '@/persistence/database'
import { restoreProfiles } from '@/persistence/profiles-save'
import { createRecordsSave, restoreRecords } from '@/persistence/records-save'
import { createRunSave, restoreRun } from '@/persistence/run-save'
import { restoreSettings } from '@/persistence/settings-save'
import { useGameStore } from '@/stores/game-store'
import { useProfilesStore, type ProfileData } from '@/stores/profiles-store'
import { emptyRecords, useRecordsStore } from '@/stores/records-store'
import { useSettingsStore } from '@/stores/settings-store'
import { useTabStore } from '@/stores/tab-store'

function save(key: EntryKey, value: unknown) {
  if (useTabStore.getState().isReplaced) return
  // The game stays playable when storage is full or blocked.
  writeEntry(key, value).catch((error) => console.warn(`Could not save ${key}`, error))
}

async function readProfileData(id: string): Promise<ProfileData> {
  const [run, records] = await Promise.all([readEntry(`run:${id}`), readEntry(`records:${id}`)])
  return { run: restoreRun(run), records: restoreRecords(records) ?? emptyRecords }
}

/** Restores saved data, then saves every later change. Never rejects. */
export async function initPersistence(): Promise<void> {
  // Before reading, so an older tab cannot save after this one has read.
  claimTab()
  try {
    const [settings, savedProfiles] = await Promise.all([
      readEntry('settings'),
      readEntry('profiles'),
    ])
    const restoredSettings = restoreSettings(settings)
    if (restoredSettings) useSettingsStore.setState(restoredSettings)

    const restoredProfiles = restoreProfiles(savedProfiles)
    if (restoredProfiles) {
      const { profiles, activeId } = restoredProfiles
      const data = await Promise.all(
        profiles.map(async ({ id }) => [id, await readProfileData(id)] as const),
      )
      useProfilesStore.getState().restore(profiles, activeId, Object.fromEntries(data))
    }
  } catch (error) {
    console.warn('Could not load saved data', error)
  }

  useProfilesStore.subscribe(({ profiles, activeId }, previous) => {
    save('profiles', { profiles, activeId })
    const removedIds = previous.profiles
      .map(({ id }) => id)
      .filter((id) => !profiles.some((profile) => profile.id === id))
    if (removedIds.length === 0) return
    deleteEntries(
      removedIds.flatMap((id) => [`run:${id}` as const, `records:${id}` as const]),
    ).catch((error) => console.warn('Could not delete a profile', error))
  })
  useGameStore.subscribe(({ game, actions }, previous) => {
    const { activeId } = useProfilesStore.getState()
    if (activeId && game && game !== previous.game) {
      save(`run:${activeId}`, createRunSave(game, actions))
    }
  })
  useRecordsStore.subscribe((records) => {
    const { activeId } = useProfilesStore.getState()
    if (activeId) save(`records:${activeId}`, createRecordsSave(records))
  })
  useSettingsStore.subscribe(({ language, sound, volumes, reducedMotion, difficulty }) => {
    save('settings', { language, sound, volumes, reducedMotion, difficulty })
  })
}
