import { PageLayout } from '@/app/page-layout'
import { Switch } from '@/components/ui/switch'
import { useSettingsStore } from '@/stores/settings-store'

const options = [
  { key: 'sound', label: 'Sound effects' },
  { key: 'music', label: 'Music' },
  { key: 'reducedMotion', label: 'Reduce motion' },
] as const

export function SettingsPage() {
  const settings = useSettingsStore()

  return (
    <PageLayout title="Settings">
      <div className="w-full max-w-md divide-y rounded-lg border">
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
    </PageLayout>
  )
}
