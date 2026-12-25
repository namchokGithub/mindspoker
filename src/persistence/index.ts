import { readEntry, writeEntry } from '@/persistence/database'
import { restoreRecords } from '@/persistence/records-save'
import { createRunSave, restoreRun } from '@/persistence/run-save'
import { restoreSettings } from '@/persistence/settings-save'
import { useGameStore } from '@/stores/game-store'
import { useRecordsStore } from '@/stores/records-store'
import { useSettingsStore } from '@/stores/settings-store'

function save(key: 'run' | 'settings' | 'records', value: unknown) {
  // The game stays playable when storage is full or blocked.
  writeEntry(key, value).catch((error) => console.warn(`Could not save ${key}`, error))
}

/** Restores saved data, then saves every later change. Never rejects. */
export async function initPersistence(): Promise<void> {
  try {
    const [run, settings, records] = await Promise.all([
      readEntry('run'),
      readEntry('settings'),
      readEntry('records'),
    ])
    const restoredRun = restoreRun(run)
    const restoredSettings = restoreSettings(settings)
    const bestRounds = restoreRecords(records)
    if (bestRounds) useRecordsStore.setState({ bestRounds })
    if (restoredRun) useGameStore.setState(restoredRun)
    if (restoredSettings) useSettingsStore.setState(restoredSettings)
  } catch (error) {
    console.warn('Could not load saved data', error)
  }

  useGameStore.subscribe(({ game, actions }, previous) => {
    if (game && game !== previous.game) save('run', createRunSave(game, actions))
  })
  useRecordsStore.subscribe(({ bestRounds }) => save('records', bestRounds))
  useSettingsStore.subscribe(({ sound, reducedMotion, difficulty }) => {
    save('settings', { sound, reducedMotion, difficulty })
  })
}
