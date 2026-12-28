import { ChevronDown, Play, RotateCcw, Sparkles, Square } from 'lucide-react'

import type { MusicTrackId } from '@/audio/music/music-types'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/features/audio-playground/copy-button'
import { formatTrack } from '@/features/audio-playground/format-preset'
import {
  editTrack,
  resetTrack,
  trackIds,
  usePlaygroundStore,
  useTrack,
} from '@/features/audio-playground/playground-store'
import { SettingSlider } from '@/features/audio-playground/setting-slider'
import type { MusicStatus } from '@/features/audio-playground/use-music'
import { cn } from '@/lib/utils'

// A developer tool that players never see, so its texts are here and not in src/i18n.
const trackLabels: Record<MusicTrackId, string> = {
  menu: 'เมนูหลัก',
  table: 'โต๊ะเล่นไพ่',
  opponent: 'เจอคู่ต่อสู้',
  shop: 'ร้านค้า',
}

interface MusicPanelProps {
  status: MusicStatus | null
  onPlay: (id: MusicTrackId) => void
  onStop: () => void
  isPlayingRound: boolean
  onPlayRound: () => void
}

export function MusicPanel({
  status,
  onPlay,
  onStop,
  isPlayingRound,
  onPlayRound,
}: MusicPanelProps) {
  return (
    <section aria-label="เพลง" className="flex flex-col gap-3 rounded-xl panel p-4">
      <h2 className="font-semibold">เพลง</h2>
      <Button
        variant="secondary"
        className="h-11"
        aria-pressed={isPlayingRound}
        onClick={onPlayRound}
      >
        {isPlayingRound ? <Square aria-hidden /> : <Sparkles aria-hidden />}
        {isPlayingRound ? 'หยุดเอฟเฟกต์' : 'เล่นเอฟเฟกต์ทับเพลง'}
      </Button>
      {trackIds.length === 0 && <p className="text-sm text-muted-foreground">ยังไม่มีเพลง</p>}
      <ul className="flex flex-col gap-2">
        {trackIds.map((id) => (
          <TrackCard
            key={id}
            id={id}
            status={status?.id === id ? status : null}
            onPlay={onPlay}
            onStop={onStop}
          />
        ))}
      </ul>
    </section>
  )
}

function TrackCard({
  id,
  status,
  onPlay,
  onStop,
}: {
  id: MusicTrackId
  status: MusicStatus | null
  onPlay: (id: MusicTrackId) => void
  onStop: () => void
}) {
  const track = useTrack(id)
  const isEdited = usePlaygroundStore((state) => state.tracks[id] !== undefined)
  const isPlaying = status !== null && !status.hasFailed

  return (
    <li
      className={cn(
        'rounded-lg border border-border bg-background/40',
        isPlaying && 'border-gold bg-accent/60',
      )}
    >
      <button
        type="button"
        data-track={id}
        aria-pressed={isPlaying}
        className="flex min-h-13 w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        onClick={() => (isPlaying ? onStop() : onPlay(id))}
      >
        <span className="text-gold">
          {isPlaying ? (
            <Square aria-hidden className="size-4 fill-current" />
          ) : (
            <Play aria-hidden className="size-4 fill-current" />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block leading-snug font-medium">{trackLabels[id]}</span>
          <span className="block text-xs text-muted-foreground tabular-nums">
            {status?.hasFailed
              ? 'โหลดเพลงไม่สำเร็จ ลองอีกครั้ง'
              : status?.isLoading
                ? 'กำลังโหลด…'
                : `${id} · ${track.tempo} BPM`}
          </span>
        </span>
        {isEdited && <span className="text-xs font-medium text-gold">แก้แล้ว</span>}
      </button>
      <details className="group/mix px-3 pb-1">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
          <ChevronDown
            aria-hidden
            className="size-4 -rotate-90 transition-transform duration-150 group-open/mix:rotate-0"
          />
          ปรับจังหวะและความดังแต่ละส่วน
        </summary>
        <div className="flex flex-col gap-1 pb-2">
          <SettingSlider
            label="จังหวะ"
            unit="BPM"
            min={40}
            max={200}
            step={1}
            value={track.tempo}
            onChange={(tempo) => editTrack({ ...track, tempo })}
          />
          {track.parts.map((part, index) => (
            <SettingSlider
              key={part.id}
              label={part.id}
              unit="dB"
              min={-60}
              max={6}
              step={0.5}
              value={part.volume}
              onChange={(volume) =>
                editTrack({ ...track, parts: track.parts.with(index, { ...part, volume }) })
              }
            />
          ))}
          <div className="flex flex-wrap gap-2 pt-1">
            <CopyButton label="คัดลอกค่าเพลง" getText={() => formatTrack(track)} />
            <Button
              variant="outline"
              className="h-11 px-3"
              disabled={!isEdited}
              onClick={() => resetTrack(id)}
            >
              <RotateCcw aria-hidden />
              คืนค่าเดิม
            </Button>
          </div>
        </div>
      </details>
    </li>
  )
}
