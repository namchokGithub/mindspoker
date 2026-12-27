import { en, type Messages } from '@/i18n/en'
import { th } from '@/i18n/th'

export type Language = 'en' | 'th'

/** To add a language, add its code above and its texts here. Each name is in its own language. */
export const languages: Record<Language, { name: string; messages: Messages }> = {
  th: { name: 'ไทย', messages: th },
  en: { name: 'English', messages: en },
}

export const languageIds = Object.keys(languages) as Language[]

/** Used until the player chooses a language. */
export const defaultLanguage: Language = 'th'
