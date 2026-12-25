import { en, type Messages } from '@/i18n/en'
import { th } from '@/i18n/th'

export type Language = 'en' | 'th'

/** To add a language, add its code above and its texts here. Each name is in its own language. */
export const languages: Record<Language, { name: string; messages: Messages }> = {
  en: { name: 'English', messages: en },
  th: { name: 'ไทย', messages: th },
}

export const languageIds = Object.keys(languages) as Language[]

/** Picks the first supported language, such as "th" for "th-TH". Falls back to English. */
export function detectLanguage(preferred: readonly string[]): Language {
  for (const tag of preferred) {
    const code = tag.toLowerCase().split('-')[0]
    const language = languageIds.find((id) => id === code)
    if (language) return language
  }
  return 'en'
}
