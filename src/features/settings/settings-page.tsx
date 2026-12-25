import { PageLayout } from '@/app/page-layout'
import { Switch } from '@/components/ui/switch'
import { version } from '@/lib/version'
import { useSettingsStore } from '@/stores/settings-store'

const options = [
  { key: 'sound', label: 'Sound effects' },
  { key: 'reducedMotion', label: 'Reduce motion' },
] as const

export function SettingsPage() {
  const settings = useSettingsStore()

  return (
    <PageLayout title="Settings" className="max-w-md">
      <div className="divide-y rounded-lg border bg-card">
        {options.map(({ key, label }) => (
          <label key={key} className="flex min-h-14 items-center justify-between gap-4 px-4">
            {label}
            <Switch
              checked={settings[key]}
              onCheckedChange={(checked) => settings.update({ [key]: checked })}
            />
          </label>
        ))}
      </div>
      <p className="text-center text-sm text-muted-foreground">Version {version}</p>
    </PageLayout>
  )
}
