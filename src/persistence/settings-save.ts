import * as z from 'zod/mini'

import { languageIds } from '@/i18n/languages'

const settingsSchema = z.object({
  // Settings saved before languages existed do not have this field. The browser decides then.
  language: z.optional(z.enum(languageIds)),
  sound: z.boolean(),
  reducedMotion: z.boolean(),
  // Settings saved before difficulties existed do not have this field.
  difficulty: z._default(z.enum(['easy', 'normal', 'hard']), 'easy'),
})

export type SettingsSave = z.infer<typeof settingsSchema>

export function restoreSettings(value: unknown): SettingsSave | null {
  return settingsSchema.safeParse(value).data ?? null
}
