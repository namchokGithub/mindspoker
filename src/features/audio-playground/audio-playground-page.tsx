// A developer tool that players never see, so its texts are here and not in src/i18n.
import { useEffect, useState } from 'react'

import { PageLayout } from '@/app/page-layout'
import { soundEngine } from '@/audio/sound-engine'
import type { SoundId } from '@/audio/sound-presets'
import { PalaceBackdrop } from '@/components/scene/palace-backdrop'
import { Button } from '@/components/ui/button'
import { ChoiceGroup } from '@/features/audio-playground/choice-group'
import { CopyButton } from '@/features/audio-playground/copy-button'
import { formatPreset } from '@/features/audio-playground/format-preset'
import { MusicPanel } from '@/features/audio-playground/music-panel'
import { trackIds, usePlaygroundStore } from '@/features/audio-playground/playground-store'
import { SequencePanel } from '@/features/audio-playground/sequence-panel'
import { roundSequence, type Sequence } from '@/features/audio-playground/sequences'
import { SoundEditor } from '@/features/audio-playground/sound-editor'
import { SoundList } from '@/features/audio-playground/sound-list'
import { useMusic } from '@/features/audio-playground/use-music'
import { useSequence } from '@/features/audio-playground/use-sequence'
import { VolumeBar } from '@/features/audio-playground/volume-bar'
import { useMediaQuery } from '@/lib/use-media-query'
import { cn } from '@/lib/utils'

const views = [
  { value: 'sounds', label: 'เสียง' },
  { value: 'editor', label: 'ปรับเสียง' },
  { value: 'sequences', label: 'ลองในเกม' },
  { value: 'music', label: 'เพลง' },
] as const
type View = (typeof views)[number]['value']

export function AudioPlaygroundPage() {
  const [selectedId, setSelectedId] = useState<SoundId>('ui-tap')
  const [chosenView, setChosenView] = useState<View>('sounds')
  /** Counts the sequences, so each one measures its own highest number of voices. */
  const [sequenceCount, setSequenceCount] = useState(0)
  const sequence = useSequence()
  const music = useMusic()
  const sounds = usePlaygroundStore((state) => state.sounds)

  // The list always has its own column here, and the full layout has one for everything.
  const isWide = useMediaQuery('(min-width: 64rem)')
  const view = isWide && chosenView === 'sounds' ? 'editor' : chosenView

  useEffect(() => {
    soundEngine.start()
    void soundEngine.prerender()
    return soundEngine.stopAll
  }, [])

  const editedIds = Object.keys(sounds) as SoundId[]

  const startSequence = (next: Sequence) => {
    setSequenceCount((count) => count + 1)
    void sequence.start(next)
  }
  const stopSequence = () => {
    sequence.stop()
    soundEngine.stopAll()
  }

  const columnClassName = 'min-w-0 rounded-xl lg:min-h-0 lg:overflow-y-auto'

  return (
    <PageLayout
      title="ห้องลองเสียง"
      className="max-w-[100rem] lg:h-dvh lg:[&>main]:min-h-0"
      actions={
        <>
          <CopyButton
            label={`คัดลอกที่แก้ทั้งหมด ${editedIds.length}`}
            shortLabel={`คัดลอก ${editedIds.length}`}
            isDisabled={editedIds.length === 0}
            getText={() => editedIds.map((id) => formatPreset(id, sounds[id]!)).join('\n')}
          />
          <Button
            variant="outline"
            className="h-11 px-3"
            disabled={editedIds.length === 0}
            onClick={() => usePlaygroundStore.setState({ sounds: {} })}
          >
            คืนค่าทุกเสียง
          </Button>
        </>
      }
    >
      <PalaceBackdrop isQuiet />
      <div data-silent lang="th" className="flex min-h-0 flex-1 flex-col gap-4">
        <VolumeBar
          meterKey={sequenceCount}
          onStopAll={() => {
            stopSequence()
            music.stop()
          }}
        />
        <ChoiceGroup
          label="ส่วนของหน้า"
          className="xl:hidden"
          choices={isWide ? views.slice(1) : [...views]}
          value={view}
          onChange={setChosenView}
        />
        <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[21rem_minmax(0,1fr)] xl:grid-cols-[21rem_minmax(0,1fr)_22rem]">
          <div className={cn(columnClassName, view !== 'sounds' && 'max-lg:hidden')}>
            <SoundList
              selectedId={selectedId}
              onSelect={setSelectedId}
              onEdit={(id) => {
                setSelectedId(id)
                setChosenView('editor')
                window.scrollTo({ top: 0 })
              }}
            />
          </div>
          <div className={cn(columnClassName, view !== 'editor' && 'max-xl:hidden')}>
            <SoundEditor key={selectedId} id={selectedId} />
          </div>
          <div
            className={cn(
              columnClassName,
              'flex flex-col gap-4',
              view !== 'sequences' && view !== 'music' && 'max-xl:hidden',
            )}
          >
            {/* The full layout shows one of the two at a time, because both are long. */}
            <ChoiceGroup
              label="ลองในเกมหรือเพลง"
              className="max-xl:hidden"
              choices={views.slice(2)}
              value={view === 'music' ? 'music' : 'sequences'}
              onChange={setChosenView}
            />
            <div className={cn(view === 'music' && 'hidden')}>
              <SequencePanel
                running={sequence.running}
                onStart={startSequence}
                onStop={stopSequence}
              />
            </div>
            <div className={cn(view !== 'music' && 'hidden')}>
              <MusicPanel
                status={music.status}
                onPlay={(id) => void music.play(id)}
                onStop={music.stop}
                isPlayingRound={sequence.running?.id === roundSequence.id}
                onPlayRound={() => {
                  if (sequence.running?.id === roundSequence.id) {
                    stopSequence()
                    return
                  }
                  const isSilent = !music.status || music.status.hasFailed
                  if (isSilent && trackIds.includes('table')) void music.play('table')
                  startSequence(roundSequence)
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}
