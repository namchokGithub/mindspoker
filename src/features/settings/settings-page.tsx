import { Languages } from 'lucide-react'

import { PageLayout } from '@/app/page-layout'
import { Switch } from '@/components/ui/switch'
import { languageIds, languages, type Language } from '@/i18n/languages'
import { useMessages } from '@/i18n/use-messages'
import { version } from '@/lib/version'
import { useSettingsStore } from '@/stores/settings-store'

const switches = ['sound', 'reducedMotion'] as const

export function SettingsPage() {
  const t = useMessages()
  const settings = useSettingsStore()

  return (
    <PageLayout title={t.settings.title} className="max-w-md">
      <div className="divide-y rounded-lg border bg-card">
        <label className="flex min-h-14 items-center justify-between gap-4 px-4">
          {/* The icon helps a player who cannot read the current language. */}
          <span className="flex items-center gap-2">
            <Languages aria-hidden className="size-5" />
            {t.settings.language}
          </span>
          <select
            value={settings.language}
            onChange={(event) => settings.update({ language: event.target.value as Language })}
            className="h-11 cursor-pointer rounded-lg border border-input bg-card px-3 outline-none focus-visible:ring-3 focus-visible:ring-ring"
          >
            {languageIds.map((id) => (
              <option key={id} value={id} lang={id}>
                {languages[id].name}
              </option>
            ))}
          </select>
        </label>
        {switches.map((key) => (
          <label key={key} className="flex min-h-14 items-center justify-between gap-4 px-4">
            {t.settings[key]}
            <Switch
              checked={settings[key]}
              onCheckedChange={(checked) => settings.update({ [key]: checked })}
            />
          </label>
        ))}
      </div>
      <p className="text-center text-sm text-muted-foreground">{t.version(version)}</p>
    </PageLayout>
  )
}
