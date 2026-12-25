import type { Messages } from '@/i18n/en'
import { languages } from '@/i18n/languages'
import { useSettingsStore } from '@/stores/settings-store'

/** The texts of the selected language. The component updates when the language changes. */
export function useMessages(): Messages {
  return languages[useSettingsStore((state) => state.language)].messages
}
