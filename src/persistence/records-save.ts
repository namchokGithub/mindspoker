import * as z from 'zod/mini'

import { challengeIds } from '@/content/challenges'
import type { ClassStats } from '@/content/class-stories'
import { classIds } from '@/content/classes'
import { opponentIds } from '@/content/opponents'
import { emptyStats } from '@/content/quests'
import type { Records } from '@/stores/records-store'

const count = z.int().check(z.nonnegative())
const statsSchema = z.object({
  roundsWon: count,
  runsWon: count,
  quickWins: count,
  itemsBought: count,
  sacrifices: count,
  contracts: count,
  bigHands: count,
  bestHand: z.number().check(z.nonnegative()),
  // Missing in stats from before opponents.
  calmDuels: z._default(count, 0),
  // Missing in stats from before the stories of the classes.
  cardsEvolved: z._default(count, 0),
  straightsAndFlushes: z._default(count, 0),
})
const recordsSchema = z.object({
  easy: count,
  normal: count,
  // Records saved before Hard existed do not have this field.
  hard: z._default(count, 0),
  // Records saved before challenges existed do not have this field.
  challenges: z._default(z.array(z.string()), []),
  // Records saved before opponents existed do not have this field.
  opponents: z._default(z.array(z.string()), []),
  // Records saved before quests existed do not have this field.
  stats: z._default(statsSchema, emptyStats),
  // Records saved before the stories of the classes existed do not have this field.
  classes: z._default(z.record(z.string(), statsSchema), {}),
})

export function createRecordsSave({
  bestRounds,
  completedChallenges,
  beatenOpponents,
  stats,
  classStats,
}: Records) {
  return {
    ...bestRounds,
    challenges: completedChallenges,
    opponents: beatenOpponents,
    stats,
    classes: classStats,
  }
}

export function restoreRecords(value: unknown): Records | null {
  const save = recordsSchema.safeParse(value)
  if (!save.success) return null

  const { challenges, opponents, stats, classes, ...bestRounds } = save.data
  return {
    bestRounds,
    completedChallenges: challengeIds.filter((id) => challenges.includes(id)),
    beatenOpponents: opponentIds.filter((id) => opponents.includes(id)),
    stats,
    classStats: Object.fromEntries(
      classIds.map((id) => [id, classes[id] ?? emptyStats]),
    ) as ClassStats,
  }
}
