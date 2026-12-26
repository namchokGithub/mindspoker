import * as z from 'zod/mini'

import { classIds } from '@/content/classes'
import type { Profile } from '@/stores/profiles-store'

const profilesSchema = z.object({
  activeId: z.nullable(z.string()),
  profiles: z.array(
    z.object({
      id: z.string().check(z.minLength(1)),
      name: z.string().check(z.minLength(1)),
      // Missing in profiles from before classes, and unknown when a class was removed.
      classId: z.catch(z.enum(classIds), 'wanderer'),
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
    profiles,
  }
}
