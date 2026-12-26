import { difficulties, type Difficulty } from '@/content/game-config'
import type { Messages } from '@/i18n/en'

/** Null when no round has been won. */
export function formatBestRounds(
  bestRounds: Record<Difficulty, number>,
  t: Messages,
): string | null {
  const records = (Object.keys(difficulties) as Difficulty[])
    .filter((id) => bestRounds[id] > 0)
    .map((id) => `${t.difficultyNames[id]} ${bestRounds[id]}`)
  return records.length > 0 ? `${t.menu.mostRoundsWon}: ${records.join(', ')}` : null
}
