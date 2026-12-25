import * as z from 'zod/mini'

const roundCount = z.int().check(z.nonnegative())
const recordsSchema = z.object({ easy: roundCount, normal: roundCount })

export type RecordsSave = z.infer<typeof recordsSchema>

export function restoreRecords(value: unknown): RecordsSave | null {
  return recordsSchema.safeParse(value).data ?? null
}
