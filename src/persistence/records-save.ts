import * as z from 'zod/mini'

import { challengeIds } from '@/content/challenges'
import type { Records } from '@/stores/records-store'

const roundCount = z.int().check(z.nonnegative())
const recordsSchema = z.object({
  easy: roundCount,
  normal: roundCount,
  // Records saved before challenges existed do not have this field.
  challenges: z._default(z.array(z.string()), []),
})

export function createRecordsSave({ bestRounds, completedChallenges }: Records) {
  return { ...bestRounds, challenges: completedChallenges }
}

export function restoreRecords(value: unknown): Records | null {
  const save = recordsSchema.safeParse(value)
  if (!save.success) return null

  const { challenges, ...bestRounds } = save.data
  return { bestRounds, completedChallenges: challengeIds.filter((id) => challenges.includes(id)) }
}
