import { Square } from 'lucide-react'
import { useEffect, useId, useState } from 'react'

import { soundEngine, type VolumeChannel } from '@/audio/sound-engine'
import { MAX_VOICES } from '@/audio/voice-limits'
import { Button } from '@/components/ui/button'
import { usePlaygroundStore } from '@/features/audio-playground/playground-store'

const channels: { id: VolumeChannel; label: string }[] = [
  { id: 'master', label: 'รวม' },
  { id: 'effects', label: 'เอฟเฟกต์' },
  { id: 'music', label: 'เพลง' },
]

interface VolumeBarProps {
  /** Changes when the highest number of voices starts at zero again. */
  meterKey: number
  onStopAll: () => void
}

export function VolumeBar({ meterKey, onStopAll }: VolumeBarProps) {
  const volumes = usePlaygroundStore((state) => state.volumes)

  useEffect(() => {
    for (const { id } of channels) soundEngine.setVolume(id, volumes[id])
  }, [volumes])

  return (
    <div className="sticky top-2 z-20 grid grid-cols-3 items-center gap-x-3 rounded-xl panel-royal px-4 py-3 sm:grid-cols-[repeat(3,minmax(0,1fr))_auto_auto] sm:gap-x-5 sm:py-2">
      {channels.map(({ id, label }) => (
        <VolumeSlider
          key={id}
          label={label}
          value={volumes[id]}
          onChange={(value) =>
            usePlaygroundStore.setState({ volumes: { ...volumes, [id]: value } })
          }
        />
      ))}
      <VoiceMeter key={meterKey} />
      <Button className="h-11 px-4 max-sm:justify-self-end" onClick={onStopAll}>
        <Square aria-hidden className="fill-current" />
        หยุดทั้งหมด
      </Button>
    </div>
  )
}

function VolumeSlider({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (value: number) => void
}) {
  const id = useId()
  const percent = `${Math.round(value * 100)}%`

  return (
    <div className="min-w-0 items-center gap-3 lg:flex">
      <div className="flex justify-between gap-2 text-sm">
        <label htmlFor={id}>{label}</label>
        <span className="text-muted-foreground tabular-nums lg:order-last lg:w-10 lg:text-right">
          {percent}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={value}
        aria-valuetext={percent}
        className="block h-11 w-full min-w-0 cursor-pointer rounded-md accent-gold outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        onChange={({ target }) => onChange(target.valueAsNumber)}
      />
    </div>
  )
}

function VoiceMeter() {
  const [{ count, highest }, setVoices] = useState({ count: 0, highest: 0 })

  useEffect(() => {
    const timer = setInterval(() => {
      const next = soundEngine.getVoiceCount()
      setVoices((voices) =>
        voices.count === next ? voices : { count: next, highest: Math.max(voices.highest, next) },
      )
    }, 40)
    return () => clearInterval(timer)
  }, [])

  return (
    <p
      data-testid="voices"
      className="text-sm whitespace-nowrap text-muted-foreground tabular-nums max-sm:col-span-2"
    >
      กำลังดัง{' '}
      <span className="inline-block w-5 text-right font-semibold text-foreground">{count}</span>/
      {MAX_VOICES} <span className="ml-1">สูงสุด {highest}</span>
    </p>
  )
}
