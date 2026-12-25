import * as z from 'zod/mini'

const settingsSchema = z.object({
  sound: z.boolean(),
  reducedMotion: z.boolean(),
  // Settings saved before difficulties existed do not have this field.
  difficulty: z._default(z.enum(['easy', 'normal']), 'easy'),
})

export type SettingsSave = z.infer<typeof settingsSchema>

export function restoreSettings(value: unknown): SettingsSave | null {
  return settingsSchema.safeParse(value).data ?? null
}
