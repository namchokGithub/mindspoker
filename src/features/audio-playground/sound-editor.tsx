import { Play, Plus, RotateCcw } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'

import { soundEngine } from '@/audio/sound-engine'
import { soundPresets, type SoundId } from '@/audio/sound-presets'
import type { SoundPreset } from '@/audio/sound-types'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { CopyButton } from '@/features/audio-playground/copy-button'
import { formatPreset } from '@/features/audio-playground/format-preset'
import { LayerEditor, type LayerView } from '@/features/audio-playground/layer-editor'
import {
  editSound,
  usePlaygroundStore,
  usePreset,
} from '@/features/audio-playground/playground-store'
import { SettingSlider } from '@/features/audio-playground/setting-slider'
import { getSoundLabel } from '@/features/audio-playground/sound-labels'
import { Waveform } from '@/features/audio-playground/waveform'
import { useMessages } from '@/i18n/use-messages'

const AUTO_PLAY_DELAY_MS = 250

const closedView: LayerView = { isOpen: false, isMuted: false, isSolo: false }

const createViews = ({ layers }: SoundPreset): LayerView[] =>
  // One layer is short enough to show at once.
  layers.map(() => ({ ...closedView, isOpen: layers.length === 1 }))

/** Older copies of the sound would hide the change. */
function playAlone(preset: SoundPreset) {
  soundEngine.stopAll()
  soundEngine.preview(preset)
}

/** Edits one sound. Give it the id of the sound as its key. */
export function SoundEditor({ id }: { id: SoundId }) {
  const t = useMessages()
  const switchId = useId()
  const preset = usePreset(id)
  const isEdited = usePlaygroundStore((state) => state.sounds[id] !== undefined)
  const isAutoPlay = usePlaygroundStore((state) => state.isAutoPlay)
  const [views, setViews] = useState(() => createViews(preset))

  const hasSolo = views.some(({ isSolo }) => isSolo)
  const isAudible = ({ isMuted, isSolo }: LayerView) => (hasSolo ? isSolo : !isMuted)
  const audible = useMemo(() => {
    const layers = preset.layers.filter((_, index) => {
      const view = views[index] ?? closedView
      return views.some(({ isSolo }) => isSolo) ? view.isSolo : !view.isMuted
    })
    return layers.length === preset.layers.length ? preset : { ...preset, layers }
  }, [preset, views])

  const isChangeUnheard = useRef(false)
  useEffect(() => {
    if (!isChangeUnheard.current) return
    const timer = setTimeout(() => {
      isChangeUnheard.current = false
      playAlone(audible)
    }, AUTO_PLAY_DELAY_MS)
    return () => clearTimeout(timer)
  }, [audible])

  const change = (changes: Partial<SoundPreset>) => {
    isChangeUnheard.current = isAutoPlay
    editSound(id, { ...preset, ...changes })
  }
  /** Changes the layers and how they are shown together, so they always match. */
  const changeLayers = (layers: SoundPreset['layers'], nextViews: LayerView[]) => {
    change({ layers })
    setViews(nextViews)
  }

  const { layers } = preset

  return (
    <section aria-label="ปรับเสียง" className="flex flex-col gap-4 rounded-xl panel p-4 sm:p-5">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 className="text-lg font-semibold">{getSoundLabel(id, t)}</h2>
        <code className="text-xs text-muted-foreground">{id}</code>
        {isEdited && <span className="text-sm font-medium text-gold">แก้แล้ว</span>}
      </header>

      <Waveform preset={audible} />

      <div className="flex flex-wrap items-center gap-2">
        <Button className="h-11 px-4" onClick={() => playAlone(audible)}>
          <Play aria-hidden />
          เล่น
        </Button>
        <Button
          variant="secondary"
          className="h-11 px-3"
          onClick={() => playAlone(soundPresets[id])}
        >
          <Play aria-hidden />
          เล่นต้นฉบับ
        </Button>
        <Button
          variant="outline"
          className="h-11 px-3"
          disabled={!isEdited}
          onClick={() => {
            change(soundPresets[id])
            setViews(createViews(soundPresets[id]))
          }}
        >
          <RotateCcw aria-hidden />
          คืนค่าเดิม
        </Button>
        <CopyButton label="คัดลอกโค้ด" getText={() => formatPreset(id, preset)} />
        <label
          htmlFor={switchId}
          className="flex min-h-11 cursor-pointer items-center gap-2 text-sm sm:ml-auto"
        >
          เล่นเองหลังแก้
          <Switch
            id={switchId}
            checked={isAutoPlay}
            onCheckedChange={(checked) => usePlaygroundStore.setState({ isAutoPlay: checked })}
          />
        </label>
      </div>

      <div className="grid gap-x-5 gap-y-1 sm:grid-cols-2 2xl:grid-cols-4">
        <SettingSlider
          label="ความดังทั้งเสียง"
          min={0}
          max={1}
          step={0.01}
          value={preset.volume}
          onChange={(volume) => change({ volume })}
        />
        <SettingSlider
          label="สุ่มระดับเสียง"
          min={0}
          max={0.2}
          step={0.005}
          value={preset.pitchVariation}
          onChange={(pitchVariation) => change({ pitchVariation })}
        />
        <SettingSlider
          label="ซ้อนได้กี่เสียง"
          min={1}
          max={12}
          step={1}
          value={preset.voices}
          onChange={(voices) => change({ voices: Math.round(voices) })}
        />
        <SettingSlider
          label="เสียงก้องในโถง"
          min={0}
          max={1}
          step={0.01}
          value={preset.space}
          onChange={(space) => change({ space })}
        />
      </div>

      <div className="flex items-center justify-between">
        <h3 className="font-semibold">ชั้นเสียง {layers.length}</h3>
        <Button
          variant="outline"
          className="h-11 px-3"
          onClick={() =>
            changeLayers(
              [...layers, { frequency: 587.33, volume: 0.3, shape: 1, release: 0.3 }],
              [...views, { ...closedView, isOpen: true }],
            )
          }
        >
          <Plus aria-hidden />
          เพิ่มชั้น
        </Button>
      </div>
      <ol className="flex flex-col gap-2">
        {layers.map((layer, index) => {
          const view = views[index] ?? closedView
          return (
            <LayerEditor
              key={index}
              index={index}
              layer={layer}
              view={view}
              isAudible={isAudible(view)}
              canRemove={layers.length > 1}
              onChange={(next) => change({ layers: layers.with(index, next) })}
              onViewChange={(changes) => {
                // Opening a layer changes nothing that can be heard.
                if (!('isOpen' in changes)) isChangeUnheard.current = isAutoPlay
                setViews(views.with(index, { ...view, ...changes }))
              }}
              onDuplicate={() =>
                changeLayers(
                  layers.toSpliced(index + 1, 0, layer),
                  views.toSpliced(index + 1, 0, { ...view, isSolo: false }),
                )
              }
              onRemove={() => changeLayers(layers.toSpliced(index, 1), views.toSpliced(index, 1))}
            />
          )
        })}
      </ol>
    </section>
  )
}
