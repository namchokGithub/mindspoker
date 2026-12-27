import { classIds, type ClassId } from '@/content/classes'
import type { PlayStats } from '@/content/quests'

export type ClassChapterId = `${ClassId}-${1 | 2}`

/** One of the two scenes of a class. The name and story are in `src/i18n`. */
export interface ClassChapter {
  id: ClassChapterId
  classId: ClassId
  /** Only counted in runs with the class, which leaves out challenges. */
  stat: keyof PlayStats
  goal: number
  coins: number
}

export type ClassStats = Record<ClassId, PlayStats>

const secondGoals: Record<ClassId, Pick<ClassChapter, 'stat' | 'goal'>> = {
  wanderer: { stat: 'runsWon', goal: 1 },
  gambler: { stat: 'contracts', goal: 5 },
  alchemist: { stat: 'cardsEvolved', goal: 15 },
  strategist: { stat: 'quickWins', goal: 5 },
  merchant: { stat: 'itemsBought', goal: 20 },
  trickster: { stat: 'straightsAndFlushes', goal: 15 },
}

/** Both scenes of a class together pay for the relic of that class. */
export const classChapters: ClassChapter[] = classIds.flatMap((classId): ClassChapter[] => [
  { id: `${classId}-1`, classId, stat: 'roundsWon', goal: 3, coins: 10 },
  { id: `${classId}-2`, classId, ...secondGoals[classId], coins: 20 },
])

/** Never above the goal. */
export function getClassProgress(
  { classId, stat, goal }: ClassChapter,
  classStats: ClassStats,
): number {
  return Math.min(classStats[classId][stat], goal)
}

/** The second scene of a class is only completed after the first one. */
export function getCompletedClassChapters(classStats: ClassStats): ClassChapter[] {
  const isDone = (chapter: ClassChapter) => getClassProgress(chapter, classStats) === chapter.goal
  return classChapters.filter((chapter) =>
    classChapters
      .slice(0, classChapters.indexOf(chapter) + 1)
      .filter(({ classId }) => classId === chapter.classId)
      .every(isDone),
  )
}
