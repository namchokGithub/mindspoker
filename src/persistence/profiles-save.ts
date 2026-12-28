import * as z from 'zod/mini'

import { classIds } from '@/content/classes'
import { isRelicId, isStoryRelic, RELIC_SLOTS } from '@/content/relics'
import type { Profile } from '@/stores/profiles-store'

// Missing in profiles from before relics.
const relicList = z.catch(z.array(z.string()), [])

const profilesSchema = z.object({
  activeId: z.nullable(z.string()),
  profiles: z.array(
    z.object({
      id: z.string().check(z.minLength(1)),
      name: z.string().check(z.minLength(1)),
      // Missing in profiles from before classes, and unknown when a class was removed.
      classId: z.catch(z.enum(classIds), 'wanderer'),
      ownedRelicIds: relicList,
      relicIds: relicList,
      // Missing in profiles from before the tutorial, which do not need it.
      needsTutorial: z.catch(z.optional(z.boolean()), undefined),
    }),
  ),
})

export type ProfilesSave = { activeId: string | null; profiles: Profile[] }

/** The first profile becomes active when the saved one does not exist. */
export function restoreProfiles(value: unknown): ProfilesSave | null {
  const save = profilesSchema.safeParse(value)
  if (!save.success) return null

  const { activeId, profiles } = save.data
  const ids = profiles.map(({ id }) => id)
  if (new Set(ids).size !== ids.length) return null
  return {
    activeId: activeId !== null && ids.includes(activeId) ? activeId : (ids[0] ?? null),
    profiles: profiles.map((profile) => {
      // Leaves out relics that were removed from the game.
      const ownedRelicIds = [...new Set(profile.ownedRelicIds)].filter(isRelicId)
      return {
        ...profile,
        ownedRelicIds,
        // Relics from the story are not in the list of bought ones.
        relicIds: [...new Set(profile.relicIds)]
          .filter(isRelicId)
          .filter((id) => ownedRelicIds.includes(id) || isStoryRelic(id))
          .slice(0, RELIC_SLOTS),
      }
    }),
  }
}
