import { Languages, SlidersHorizontal, Volume2, Wind, type LucideIcon } from 'lucide-react'
import { Fragment, useId } from 'react'

import { PageLayout } from '@/app/page-layout'
import { PalaceBackdrop } from '@/components/scene/palace-backdrop'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { VolumeSlider } from '@/components/volume-slider'
import { languageIds, languages, type Language } from '@/i18n/languages'
import { useMessages } from '@/i18n/use-messages'
import { version } from '@/lib/version'
import { useSettingsStore } from '@/stores/settings-store'

const volumeIds = ['master', 'music', 'effects'] as const

const switches = [
  { key: 'sound', Icon: Volume2 },
  { key: 'reducedMotion', Icon: Wind },
] as const

const rowClassName = 'flex min-h-20 items-center gap-3 rounded-lg panel p-4'

export function SettingsPage() {
  const t = useMessages()
  const settings = useSettingsStore()
  const id = useId()

  return (
    <PageLayout title={t.settings.title} className="max-w-2xl">
      <PalaceBackdrop isQuiet />
      <div className="flex flex-col gap-2 sm:gap-3">
        {/* The select goes below the text when both do not fit. */}
        <div className={`${rowClassName} flex-wrap`}>
          {/* The icon helps a player who cannot read the current language. */}
          <SettingIcon Icon={Languages} />
          <SettingText
            id={`${id}-language`}
            title={t.settings.language}
            description={t.settings.languageDescription}
          />
          <Select
            value={settings.language}
            onValueChange={(value) => settings.update({ language: value as Language })}
          >
            <SelectTrigger
              aria-labelledby={`${id}-language`}
              aria-describedby={`${id}-language-description`}
              className="max-sm:w-full"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {languageIds.map((language) => (
                <SelectItem key={language} value={language} lang={language}>
                  {languages[language].name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {switches.map(({ key, Icon }) => (
          <Fragment key={key}>
            <label
              className={`${rowClassName} cursor-pointer transition-colors hover:border-gold/60 motion-reduce:transition-none`}
            >
              <SettingIcon Icon={Icon} />
              <SettingText
                id={`${id}-${key}`}
                title={t.settings[key]}
                description={t.settings[`${key}Description`]}
              />
              <Switch
                aria-labelledby={`${id}-${key}`}
                aria-describedby={`${id}-${key}-description`}
                checked={settings[key]}
                onCheckedChange={(checked) => settings.update({ [key]: checked })}
              />
            </label>
            {key === 'sound' && (
              <div
                role="group"
                aria-labelledby={`${id}-volume`}
                className={`${rowClassName} items-start`}
              >
                <SettingIcon Icon={SlidersHorizontal} />
                <div className="min-w-0 flex-1">
                  <span id={`${id}-volume`} className="block font-semibold">
                    {t.settings.volume}
                  </span>
                  <div className="mt-1 grid gap-x-5 sm:grid-cols-3">
                    {volumeIds.map((channel) => (
                      <VolumeSlider
                        key={channel}
                        label={t.settings.volumes[channel]}
                        value={settings.volumes[channel]}
                        disabled={!settings.sound}
                        onChange={(value) =>
                          settings.update({ volumes: { ...settings.volumes, [channel]: value } })
                        }
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </Fragment>
        ))}
      </div>
      <p className="text-center text-sm text-muted-foreground">{t.version(version)}</p>
    </PageLayout>
  )
}

function SettingIcon({ Icon }: { Icon: LucideIcon }) {
  return (
    <span className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-gold/50 bg-background text-gold">
      <Icon aria-hidden className="size-6" />
    </span>
  )
}

function SettingText({
  id,
  title,
  description,
}: {
  id: string
  title: string
  description: string
}) {
  return (
    <span className="min-w-0 flex-1">
      <span id={id} className="block font-semibold">
        {title}
      </span>
      <span id={`${id}-description`} className="block text-sm text-muted-foreground">
        {description}
      </span>
    </span>
  )
}
