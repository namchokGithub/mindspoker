import { Play, SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'

import { soundEngine } from '@/audio/sound-engine'
import { soundPresets, type SoundId } from '@/audio/sound-presets'
import type { SoundGroup } from '@/audio/sound-types'
import { Button } from '@/components/ui/button'
import { ChoiceGroup } from '@/features/audio-playground/choice-group'
import { getPreset, usePlaygroundStore } from '@/features/audio-playground/playground-store'
import {
  getSoundLabel,
  getTier,
  soundGroups,
  soundIds,
  tierIds,
} from '@/features/audio-playground/sound-labels'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'

interface SoundListProps {
  selectedId: SoundId
  onSelect: (id: SoundId) => void
  /** Selects the sound and shows its editor, which is on another tab on narrow screens. */
  onEdit: (id: SoundId) => void
}

const getIds = (group: SoundGroup): SoundId[] =>
  group === 'tiers' ? tierIds : soundIds.filter((id) => soundPresets[id].group === group)

export function SoundList({ selectedId, onSelect, onEdit }: SoundListProps) {
  const [filter, setFilter] = useState<SoundGroup | 'all' | 'edited'>('all')
  const sounds = usePlaygroundStore((state) => state.sounds)
  const editedCount = Object.keys(sounds).length

  const groups = soundGroups
    .filter(({ id }) => filter === 'all' || filter === 'edited' || filter === id)
    .map((group) => ({
      ...group,
      ids: getIds(group.id).filter((id) => filter !== 'edited' || sounds[id]),
    }))
    .filter(({ ids }) => ids.length > 0)

  return (
    <section
      aria-label="เสียงทั้งหมด"
      className="flex flex-col gap-4 rounded-xl border border-border bg-background/75 p-3"
    >
      <ChoiceGroup
        label="กลุ่มเสียง"
        choices={[
          { value: 'all', label: 'ทั้งหมด' },
          ...soundGroups.map(({ id, label }) => ({ value: id, label })),
          { value: 'edited', label: `แก้แล้ว ${editedCount}` },
        ]}
        value={filter}
        onChange={setFilter}
      />
      {groups.map(({ id, label, ids }) => (
        <div key={id} className="flex flex-col gap-1.5">
          <h2 className="font-semibold">
            {label}
            <span className="ml-2 font-sans text-sm font-normal text-muted-foreground">
              {ids.length}
            </span>
          </h2>
          <ul className="flex flex-col gap-1.5">
            {ids.map((soundId) => (
              <SoundRow
                key={soundId}
                id={soundId}
                isSelected={soundId === selectedId}
                isEdited={sounds[soundId] !== undefined}
                onSelect={onSelect}
                onEdit={onEdit}
              />
            ))}
          </ul>
        </div>
      ))}
      {groups.length === 0 && (
        <p className="rounded-lg panel p-4 text-sm text-muted-foreground">ยังไม่มีเสียงที่แก้</p>
      )}
    </section>
  )
}

function SoundRow({
  id,
  isSelected,
  isEdited,
  onSelect,
  onEdit,
}: {
  id: SoundId
  isSelected: boolean
  isEdited: boolean
  onSelect: (id: SoundId) => void
  onEdit: (id: SoundId) => void
}) {
  const t = useMessages()
  const tier = getTier(id)
  const label = getSoundLabel(id, t)

  return (
    <li className="flex gap-1.5">
      <button
        type="button"
        data-sound={id}
        aria-current={isSelected}
        className={cn(
          'group/sound relative flex min-h-13 min-w-0 flex-1 cursor-pointer items-center gap-3 overflow-hidden rounded-lg panel py-1.5 pr-3 pl-2.5 text-left transition-colors outline-none hover:border-gold/60 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none',
          isSelected && 'border-gold bg-accent',
        )}
        onClick={() => {
          soundEngine.preview(getPreset(id))
          onSelect(id)
        }}
      >
        {tier && (
          <span
            aria-hidden
            className="absolute inset-y-0 left-0 w-1"
            style={{ backgroundImage: `linear-gradient(${tier.colors.join(', ')})` }}
          />
        )}
        <span
          className="flex size-8 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-background text-gold tabular-nums transition-transform group-active/sound:scale-90 motion-reduce:transition-none"
          style={tier ? { borderColor: tier.colors[0], color: tier.colors[1] } : undefined}
        >
          {tier ? (
            <span className="font-score text-sm font-bold">{tier.rank}</span>
          ) : (
            <Play aria-hidden className="size-3.5 fill-current" />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block leading-snug font-medium">{label}</span>
          <span className="block truncate font-mono text-xs text-muted-foreground">{id}</span>
        </span>
        {isEdited && <span className="shrink-0 text-xs font-medium text-gold">แก้แล้ว</span>}
      </button>
      <Button
        variant="outline"
        className="h-auto w-12 px-0 lg:hidden"
        aria-label={`ปรับเสียง ${label}`}
        onClick={() => onEdit(id)}
      >
        <SlidersHorizontal aria-hidden />
      </Button>
    </li>
  )
}
