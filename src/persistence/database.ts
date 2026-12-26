import Dexie, { type Table } from 'dexie'

/** Settings are shared. Each profile has its own run and records. */
export type EntryKey = 'settings' | 'profiles' | `run:${string}` | `records:${string}`

interface Entry {
  key: EntryKey
  /** Unknown because stored data can be damaged or come from an older version. */
  value: unknown
}

class GameDatabase extends Dexie {
  entries!: Table<Entry, EntryKey>

  constructor() {
    super('mindspoker')
    this.version(1).stores({ entries: 'key' })
    // Runs and records from before profiles belong to nobody, so they are removed.
    this.version(2).upgrade((transaction) =>
      transaction.table('entries').bulkDelete(['run', 'records']),
    )
  }
}

const database = new GameDatabase()

export async function readEntry(key: EntryKey): Promise<unknown> {
  return (await database.entries.get(key))?.value
}

export async function writeEntry(key: EntryKey, value: unknown): Promise<void> {
  await database.entries.put({ key, value })
}

export async function deleteEntries(keys: EntryKey[]): Promise<void> {
  await database.entries.bulkDelete(keys)
}
