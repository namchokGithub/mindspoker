import { create } from 'zustand'

import type { ClassId } from '@/content/classes'
import type { GameAction, GameState } from '@/engine'
import { createRandomId } from '@/lib/random-id'
import { useGameStore } from '@/stores/game-store'
import { emptyRecords, useRecordsStore, type Records } from '@/stores/records-store'

export const MAX_PROFILES = 5
export const MAX_NAME_LENGTH = 16

export interface Profile {
  id: string
  name: string
  /** Used by the next new run that is not a challenge. */
  classId: ClassId
}

export interface ProfileData {
  run: { game: GameState; actions: GameAction[] } | null
  records: Records
}

export type NameProblem = 'empty' | 'tooLong' | 'taken'

interface ProfilesState {
  profiles: Profile[]
  /** Null only when there are no profiles. */
  activeId: string | null
  /** Data of the other profiles. The data of the active one is in the game and records stores. */
  parked: Record<string, ProfileData>
  /** Replaces everything with saved profiles. */
  restore: (profiles: Profile[], activeId: string | null, data: Record<string, ProfileData>) => void
  /** Also selects the new profile. Does nothing when the name is invalid or the list is full. */
  create: (name: string) => void
  select: (id: string) => void
  rename: (id: string, name: string) => void
  /** Changes the class of the active profile. */
  setClass: (classId: ClassId) => void
  /** Selects another profile when the active one is removed. */
  remove: (id: string) => void
}

const normalizeName = (name: string) => name.normalize('NFC').trim()

/** Counts what the player sees as one character, because Thai vowels and tones are separate codes. */
const countCharacters = (text: string) => [...new Intl.Segmenter().segment(text)].length

export function getNameProblem(name: string, others: Profile[]): NameProblem | null {
  const normalized = normalizeName(name)
  if (normalized === '') return 'empty'
  if (countCharacters(normalized) > MAX_NAME_LENGTH) return 'tooLong'
  const isTaken = others.some((other) => other.name.toLowerCase() === normalized.toLowerCase())
  return isTaken ? 'taken' : null
}

export function getActiveProfile({
  profiles,
  activeId,
}: Pick<ProfilesState, 'profiles' | 'activeId'>): Profile | undefined {
  return profiles.find(({ id }) => id === activeId)
}

/** Saved by src/persistence. */
export const useProfilesStore = create<ProfilesState>()((set, get) => {
  /** Keeps the data of the profile that was active, then loads the data of the next one. */
  const activate = (profiles: Profile[], activeId: string | null) => {
    const { activeId: previousId, parked: previouslyParked } = get()
    const data = { ...previouslyParked }
    if (previousId) {
      const { game, actions } = useGameStore.getState()
      const { bestRounds, completedChallenges, stats } = useRecordsStore.getState()
      data[previousId] = {
        run: game && { game, actions },
        records: { bestRounds, completedChallenges, stats },
      }
    }
    const next = activeId ? data[activeId] : undefined
    const parked = Object.fromEntries(
      Object.entries(data).filter(
        ([id]) => id !== activeId && profiles.some((profile) => profile.id === id),
      ),
    )
    // The active ID changes first, so later changes are saved to the right profile.
    set({ profiles, activeId, parked })
    useGameStore.setState({
      game: next?.run?.game ?? null,
      actions: next?.run?.actions ?? [],
      eventBatch: null,
    })
    useRecordsStore.setState(next?.records ?? emptyRecords)
  }

  return {
    profiles: [],
    activeId: null,
    parked: {},

    restore: (profiles, activeId, data) => {
      set({ profiles: [], activeId: null, parked: data })
      activate(profiles, activeId)
    },

    create: (name) => {
      const { profiles } = get()
      if (profiles.length >= MAX_PROFILES || getNameProblem(name, profiles)) return
      const profile = {
        id: createRandomId(),
        name: normalizeName(name),
        classId: 'wanderer' as const,
      }
      activate([...profiles, profile], profile.id)
    },

    select: (id) => {
      const { profiles, activeId } = get()
      if (id !== activeId && profiles.some((profile) => profile.id === id)) activate(profiles, id)
    },

    rename: (id, name) => {
      const { profiles } = get()
      const others = profiles.filter((profile) => profile.id !== id)
      if (getNameProblem(name, others)) return
      set({
        profiles: profiles.map((profile) =>
          profile.id === id ? { ...profile, name: normalizeName(name) } : profile,
        ),
      })
    },

    setClass: (classId) => {
      const { profiles, activeId } = get()
      set({
        profiles: profiles.map((profile) =>
          profile.id === activeId ? { ...profile, classId } : profile,
        ),
      })
    },

    remove: (id) => {
      const { activeId } = get()
      const profiles = get().profiles.filter((profile) => profile.id !== id)
      activate(profiles, id === activeId ? (profiles[0]?.id ?? null) : activeId)
    },
  }
})
