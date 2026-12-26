import * as z from 'zod/mini'

import { challengeIds } from '@/content/challenges'
import { emptyStats } from '@/content/quests'
import type { Records } from '@/stores/records-store'

const count = z.int().check(z.nonnegative())
const recordsSchema = z.object({
  easy: count,
  normal: count,
  // Records saved before Hard existed do not have this field.
  hard: z._default(count, 0),
  // Records saved before challenges existed do not have this field.
  challenges: z._default(z.array(z.string()), []),
  // Records saved before quests existed do not have this field.
  stats: z._default(
    z.object({
      roundsWon: count,
      runsWon: count,
      quickWins: count,
      itemsBought: count,
      sacrifices: count,
      contracts: count,
      bigHands: count,
      bestHand: z.number().check(z.nonnegative()),
    }),
    emptyStats,
  ),
})

export function createRecordsSave({ bestRounds, completedChallenges, stats }: Records) {
  return { ...bestRounds, challenges: completedChallenges, stats }
}

export function restoreRecords(value: unknown): Records | null {
  const save = recordsSchema.safeParse(value)
  if (!save.success) return null

  const { challenges, stats, ...bestRounds } = save.data
  return {
    bestRounds,
    completedChallenges: challengeIds.filter((id) => challenges.includes(id)),
    stats,
  }
}
