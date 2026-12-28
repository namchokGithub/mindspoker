import { ChevronDown, CopyPlus, Headphones, Trash2, Volume2, VolumeX } from 'lucide-react'
import type { ReactNode } from 'react'

import { LAYER_DEFAULTS } from '@/audio/render-sound'
import type { SoundLayer } from '@/audio/sound-types'
import { Button } from '@/components/ui/button'
import { ChoiceGroup } from '@/features/audio-playground/choice-group'
import {
  mainControls,
  moreControls,
  shapeNames,
  type LayerControl,
} from '@/features/audio-playground/layer-controls'
import { getNoteName } from '@/features/audio-playground/pitch'
import { SettingSlider } from '@/features/audio-playground/setting-slider'
import { cn } from '@/lib/utils'

/** How the editor shows a layer. Not a part of the sound. */
export interface LayerView {
  isOpen: boolean
  isMuted: boolean
  isSolo: boolean
}

interface LayerEditorProps {
  index: number
  layer: SoundLayer
  view: LayerView
  isAudible: boolean
  /** A sound needs at least one layer. */
  canRemove: boolean
  onChange: (layer: SoundLayer) => void
  onViewChange: (view: Partial<LayerView>) => void
  onDuplicate: () => void
  onRemove: () => void
}

const filterChoices = [
  { value: 0, label: 'ไม่ตัด' },
  { value: -1, label: 'ตัดเสียงแหลม' },
  { value: 1, label: 'ตัดเสียงทุ้ม' },
]
const DEFAULT_CUTOFF = 2000

export function LayerEditor({
  index,
  layer,
  view,
  isAudible,
  canRemove,
  onChange,
  onViewChange,
  onDuplicate,
  onRemove,
}: LayerEditorProps) {
  const name = `ชั้น ${index + 1}`
  const settings = { ...LAYER_DEFAULTS, at: 0, ...layer }
  const { shape, frequency, filter } = settings
  const filterSide = Math.sign(filter)
  const changedCount = moreControls.filter(
    ({ key }) => settings[key] !== { ...LAYER_DEFAULTS, at: 0 }[key],
  ).length

  const renderControl = ({ key, ...control }: LayerControl) => (
    <SettingSlider
      key={key}
      {...control}
      value={settings[key]}
      onChange={(value) => onChange({ ...layer, [key]: value })}
    />
  )

  return (
    <li
      data-testid="layer"
      className={cn(
        'rounded-lg border border-border bg-background/40',
        view.isOpen && 'border-gold/50',
      )}
    >
      <div className="flex items-center sm:gap-0.5 sm:pr-1">
        <button
          type="button"
          aria-expanded={view.isOpen}
          className={cn(
            'flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg px-3 text-left text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
            !isAudible && 'opacity-55',
          )}
          onClick={() => onViewChange({ isOpen: !view.isOpen })}
        >
          <ChevronDown
            aria-hidden
            className={cn(
              'size-4 shrink-0 text-muted-foreground transition-transform duration-150',
              !view.isOpen && '-rotate-90',
            )}
          />
          <span className="shrink-0 font-medium">{name}</span>
          <span className="truncate text-muted-foreground tabular-nums">
            {getNoteName(frequency)} · {shapeNames[shape]}
            <span className="max-sm:hidden"> · ดัง {settings.volume}</span> · {settings.at} s
          </span>
        </button>
        <IconButton
          label={`ปิดเสียง${name}`}
          isPressed={view.isMuted}
          onClick={() => onViewChange({ isMuted: !view.isMuted, isSolo: false })}
        >
          {view.isMuted ? <VolumeX /> : <Volume2 />}
        </IconButton>
        <IconButton
          label={`ฟังเฉพาะ${name}`}
          isPressed={view.isSolo}
          onClick={() => onViewChange({ isSolo: !view.isSolo, isMuted: false })}
        >
          <Headphones />
        </IconButton>
        <IconButton label={`ทำซ้ำ${name}`} onClick={onDuplicate}>
          <CopyPlus />
        </IconButton>
        <IconButton label={`ลบ${name}`} isDisabled={!canRemove} onClick={onRemove}>
          <Trash2 />
        </IconButton>
      </div>

      {view.isOpen && (
        <div className="flex flex-col gap-3 border-t border-border p-3">
          <ChoiceGroup
            label="รูปคลื่น"
            choices={shapeNames.map((label, value) => ({ value, label }))}
            value={shape}
            onChange={(value) => onChange({ ...layer, shape: value })}
          />
          <div className="grid gap-x-5 gap-y-1 sm:grid-cols-2 2xl:grid-cols-3">
            <SettingSlider
              label="ความถี่"
              note={getNoteName(frequency)}
              unit="Hz"
              isPitch
              min={20}
              max={9000}
              step={1}
              value={frequency}
              onChange={(value) => onChange({ ...layer, frequency: value })}
            />
            {mainControls.map(renderControl)}
          </div>
          <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
            <ChoiceGroup
              label="ฟิลเตอร์"
              choices={filterChoices}
              value={filterSide}
              onChange={(side) =>
                onChange({ ...layer, filter: side * (Math.abs(filter) || DEFAULT_CUTOFF) })
              }
            />
            {filterSide !== 0 && (
              <SettingSlider
                label="ตัดที่"
                unit="Hz"
                isPitch
                min={50}
                max={16000}
                step={1}
                className="min-w-52 flex-1"
                value={Math.abs(filter)}
                onChange={(value) => onChange({ ...layer, filter: filterSide * value })}
              />
            )}
          </div>
          <details className="group/more">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
              <ChevronDown
                aria-hidden
                className="size-4 -rotate-90 transition-transform duration-150 group-open/more:rotate-0"
              />
              ค่าที่ใช้น้อย
              {changedCount > 0 && <span className="text-gold">ใช้อยู่ {changedCount}</span>}
            </summary>
            <div className="grid gap-x-5 gap-y-1 pt-1 sm:grid-cols-2 2xl:grid-cols-3">
              {moreControls.map(renderControl)}
            </div>
          </details>
        </div>
      )}
    </li>
  )
}

function IconButton({
  label,
  isPressed,
  isDisabled,
  onClick,
  children,
}: {
  label: string
  isPressed?: boolean
  isDisabled?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <Button
      variant="ghost"
      className="size-11 px-0 text-muted-foreground aria-pressed:bg-gold/15 aria-pressed:text-gold"
      aria-label={label}
      title={label}
      aria-pressed={isPressed}
      disabled={isDisabled}
      onClick={onClick}
    >
      {children}
    </Button>
  )
}
