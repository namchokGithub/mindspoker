import * as z from 'zod/mini'

import { languageIds } from '@/i18n/languages'

const volume = z.number().check(z.minimum(0), z.maximum(1))

const settingsSchema = z.object({
  // Settings saved before languages existed do not have this field. The default is used then.
  language: z.optional(z.enum(languageIds)),
  sound: z.boolean(),
  // Settings saved before volumes existed do not have this field. The default is used then.
  volumes: z.optional(z.object({ master: volume, effects: volume, music: volume })),
  reducedMotion: z.boolean(),
  // Settings saved before difficulties existed do not have this field.
  difficulty: z._default(z.enum(['easy', 'normal', 'hard']), 'easy'),
})

export type SettingsSave = z.infer<typeof settingsSchema>

export function restoreSettings(value: unknown): SettingsSave | null {
  return settingsSchema.safeParse(value).data ?? null
}
