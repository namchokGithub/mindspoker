import { classChapters, getCompletedClassChapters } from '@/content/class-stories'
import type { ClassId } from '@/content/classes'
import { difficulties } from '@/content/game-config'
import { opponentIds, type OpponentId } from '@/content/opponents'
import type { RelicId } from '@/content/relics'
import type { GameEvent, GameState, PokerHandType } from '@/engine'
import type { Records } from '@/stores/records-store'

/** Counted over every run of a profile, including challenges. */
export interface PlayStats {
  roundsWon: number
  runsWon: number
  /** Rounds won with at least two plays left. */
  quickWins: number
  itemsBought: number
  sacrifices: number
  contracts: number
  /** Straights and stronger hands. */
  bigHands: number
  /** The highest score of one hand. */
  bestHand: number
  /** Wins against Past Self without any raise of the target. */
  calmDuels: number
  cardsEvolved: number
  /** Includes straight flushes. */
  straightsAndFlushes: number
}

export const emptyStats: PlayStats = {
  roundsWon: 0,
  runsWon: 0,
  quickWins: 0,
  itemsBought: 0,
  sacrifices: 0,
  contracts: 0,
  bigHands: 0,
  bestHand: 0,
  calmDuels: 0,
  cardsEvolved: 0,
  straightsAndFlushes: 0,
}

export type QuestId =
  | 'strategist'
  | 'merchant'
  | 'trickster'
  | 'first-wins'
  | 'champion'
  | 'sacrifices'
  | 'contracts'
  | 'big-hands'
  | 'best-hand'
  | 'endless'
  | 'first-duel'
  | 'all-duels'
  | 'calm-duel'

interface Goal {
  /** The others come from other records of the profile. */
  stat:
    keyof PlayStats | 'challenges' | 'opponents' | 'classChapters' | 'bestRound' | 'bestHardRound'
  goal: number
  coins: number
}

/** The name and description are in `src/i18n`. */
export interface Quest extends Goal {
  id: QuestId
  unlocks?: ClassId
}

export const quests: Quest[] = [
  { id: 'strategist', stat: 'quickWins', goal: 5, coins: 20, unlocks: 'strategist' },
  { id: 'merchant', stat: 'itemsBought', goal: 15, coins: 20, unlocks: 'merchant' },
  { id: 'trickster', stat: 'challenges', goal: 1, coins: 20, unlocks: 'trickster' },
  { id: 'first-wins', stat: 'roundsWon', goal: 3, coins: 10 },
  { id: 'champion', stat: 'runsWon', goal: 1, coins: 30 },
  { id: 'sacrifices', stat: 'sacrifices', goal: 10, coins: 15 },
  { id: 'contracts', stat: 'contracts', goal: 5, coins: 15 },
  { id: 'big-hands', stat: 'bigHands', goal: 20, coins: 15 },
  { id: 'best-hand', stat: 'bestHand', goal: 2000, coins: 20 },
  { id: 'endless', stat: 'bestRound', goal: 9, coins: 30 },
  { id: 'first-duel', stat: 'opponents', goal: 1, coins: 10 },
  { id: 'all-duels', stat: 'opponents', goal: opponentIds.length, coins: 30 },
  { id: 'calm-duel', stat: 'calmDuels', goal: 1, coins: 20 },
]

export type ChapterId =
  'awakening' | 'sacrifice' | 'promise' | 'ruined-city' | 'past-life' | 'last-bet' | 'other-chair'

/** The name, description, and story are in `src/i18n`. */
export interface Chapter extends Goal {
  id: ChapterId
  /** Given for free. The only way to get this relic. */
  relicId?: RelicId
}

/** The main quest. A chapter is only completed after the ones before it. */
export const chapters: Chapter[] = [
  { id: 'awakening', stat: 'roundsWon', goal: 1, coins: 10 },
  { id: 'sacrifice', stat: 'sacrifices', goal: 3, coins: 10 },
  { id: 'promise', stat: 'contracts', goal: 2, coins: 15 },
  { id: 'ruined-city', stat: 'runsWon', goal: 1, coins: 20, relicId: 'stopped-watch' },
  { id: 'past-life', stat: 'challenges', goal: 2, coins: 25 },
  // Winning every round of Hard wins the run.
  {
    id: 'last-bet',
    stat: 'bestHardRound',
    goal: difficulties.hard.targetScores.length,
    coins: 50,
    relicId: 'slimes-hat',
  },
  {
    id: 'other-chair',
    stat: 'classChapters',
    goal: classChapters.length,
    coins: 50,
    relicId: 'book-of-names',
  },
]

const bigHandTypes: PokerHandType[] = [
  'straight',
  'flush',
  'fullHouse',
  'fourOfAKind',
  'straightFlush',
  'royalStraightFlush',
]

const straightAndFlushTypes: PokerHandType[] = [
  'straight',
  'flush',
  'straightFlush',
  'royalStraightFlush',
]

/** Adds the events of one action. The state is the one after the action. */
export function countEvents(stats: PlayStats, events: GameEvent[], state: GameState): PlayStats {
  const next = { ...stats }
  for (const event of events) {
    switch (event.type) {
      case 'HAND_PLAYED': {
        const { handType, finalScore } = event.result
        if (bigHandTypes.includes(handType)) next.bigHands++
        if (straightAndFlushTypes.includes(handType)) next.straightsAndFlushes++
        // Endless scores can pass the largest number that can be saved exactly.
        next.bestHand = Math.max(next.bestHand, Math.min(finalScore, Number.MAX_SAFE_INTEGER))
        break
      }
      case 'ROUND_WON':
        next.roundsWon++
        if (state.playsRemaining >= 2) next.quickWins++
        break
      case 'RUN_WON':
        next.runsWon++
        break
      case 'ITEM_BOUGHT':
        next.itemsBought++
        break
      case 'HAND_SACRIFICED':
        next.sacrifices++
        next.cardsEvolved += event.evolvedCardIds.length
        break
      case 'CONTRACT_COMPLETED':
        next.contracts++
        break
      case 'OPPONENT_BEATEN': {
        const pastSelf: OpponentId = 'past-self'
        if (event.definitionId === pastSelf && event.raises === 0) next.calmDuels++
        break
      }
    }
  }
  return next
}

/** Never above the goal. */
export function getProgress(
  { stat, goal }: Goal,
  { stats, classStats, bestRounds, completedChallenges, beatenOpponents }: Records,
): number {
  const value =
    stat === 'challenges'
      ? completedChallenges.length
      : stat === 'opponents'
        ? beatenOpponents.length
        : stat === 'classChapters'
          ? getCompletedClassChapters(classStats).length
          : stat === 'bestRound'
            ? Math.max(...Object.values(bestRounds))
            : stat === 'bestHardRound'
              ? bestRounds.hard
              : stats[stat]
  return Math.min(value, goal)
}

export function getCompletedQuests(records: Records): Quest[] {
  return quests.filter((quest) => getProgress(quest, records) === quest.goal)
}

/** Progress counts from the start of the profile, so several chapters can be completed at once. */
export function getCompletedChapters(records: Records): Chapter[] {
  const current = chapters.findIndex((chapter) => getProgress(chapter, records) < chapter.goal)
  return current === -1 ? chapters : chapters.slice(0, current)
}

/** Relics from completed chapters. They follow from the records, like coins. */
export function getStoryRelicIds(records: Records): RelicId[] {
  return getCompletedChapters(records).flatMap(({ relicId }) => relicId ?? [])
}

/** Paid for every won run, on top of quests. */
export const RUN_WIN_COINS = 10

/** All coins ever earned. They follow from the records, so they never need to be saved. */
export function getEarnedCoins(records: Records): number {
  const questCoins = [
    ...getCompletedQuests(records),
    ...getCompletedChapters(records),
    ...getCompletedClassChapters(records.classStats),
  ].reduce((total, { coins }) => total + coins, 0)
  return questCoins + records.stats.runsWon * RUN_WIN_COINS
}

export function isClassUnlocked(classId: ClassId, records: Records): boolean {
  const quest = quests.find(({ unlocks }) => unlocks === classId)
  return !quest || getProgress(quest, records) === quest.goal
}
