import Dexie, { type Table } from 'dexie'

interface Entry {
  key: 'run' | 'settings' | 'records'
  /** Unknown because stored data can be damaged or come from an older version. */
  value: unknown
}

class GameDatabase extends Dexie {
  entries!: Table<Entry, Entry['key']>

  constructor() {
    super('mindspoker')
    this.version(1).stores({ entries: 'key' })
  }
}

const database = new GameDatabase()

export async function readEntry(key: Entry['key']): Promise<unknown> {
  return (await database.entries.get(key))?.value
}

export async function writeEntry(key: Entry['key'], value: unknown): Promise<void> {
  await database.entries.put({ key, value })
}
