import { Languages } from 'lucide-react'
import { useId } from 'react'

import { PageLayout } from '@/app/page-layout'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { languageIds, languages, type Language } from '@/i18n/languages'
import { useMessages } from '@/i18n/use-messages'
import { version } from '@/lib/version'
import { useSettingsStore } from '@/stores/settings-store'

const switches = ['sound', 'reducedMotion'] as const

export function SettingsPage() {
  const t = useMessages()
  const settings = useSettingsStore()
  const languageId = useId()

  return (
    <PageLayout title={t.settings.title} className="max-w-md">
      <div className="divide-y rounded-lg border bg-card">
        <div className="flex min-h-14 items-center justify-between gap-4 px-4">
          {/* The icon helps a player who cannot read the current language. */}
          <label htmlFor={languageId} className="flex cursor-pointer items-center gap-2">
            <Languages aria-hidden className="size-5" />
            {t.settings.language}
          </label>
          <Select
            value={settings.language}
            onValueChange={(value) => settings.update({ language: value as Language })}
          >
            <SelectTrigger id={languageId}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {languageIds.map((id) => (
                <SelectItem key={id} value={id} lang={id}>
                  {languages[id].name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {switches.map((key) => (
          <label
            key={key}
            className="flex min-h-14 cursor-pointer items-center justify-between gap-4 px-4"
          >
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
