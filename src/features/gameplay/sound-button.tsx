import { Volume2, VolumeX } from 'lucide-react'

import { playSound } from '@/audio/play-sound'
import { Button } from '@/components/ui/button'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'
import { useSettingsStore } from '@/stores/settings-store'

/** The same setting as on the Settings page, without leaving the run. */
export function SoundButton({ className }: { className?: string }) {
  const t = useMessages()
  const isOn = useSettingsStore((state) => state.sound)
  const update = useSettingsStore((state) => state.update)
  const Icon = isOn ? Volume2 : VolumeX

  return (
    <Button
      variant="outline"
      className={cn('size-11 shrink-0 px-0', className)}
      aria-label={t.settings.sound}
      aria-pressed={isOn}
      onClick={() => {
        update({ sound: !isOn })
        // Silent when the sound was just turned off.
        playSound('ui-toggle')
      }}
    >
      <Icon aria-hidden className={isOn ? undefined : 'text-muted-foreground'} />
    </Button>
  )
}
