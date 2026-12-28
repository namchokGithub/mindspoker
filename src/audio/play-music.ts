import { musicPlayer } from '@/audio/music/music-player'
import type { MusicTrackId } from '@/audio/music/music-types'
import { soundEngine } from '@/audio/sound-engine'
import { useSettingsStore } from '@/stores/settings-store'

/** What the current page asks for. It can wait for the first gesture, or for the sound setting. */
let wanted: MusicTrackId | null = null

async function update() {
  const { sound, volumes } = useSettingsStore.getState()
  const id = sound && volumes.master > 0 && volumes.music > 0 ? wanted : null
  if (!id) {
    musicPlayer.stop()
    return
  }
  await soundEngine.ready
  // The page or the setting may have changed while this waited.
  if (id !== wanted || !useSettingsStore.getState().sound) return
  await musicPlayer.play(id).catch((error: unknown) => {
    // The game goes on without music. The next change of the track tries again.
    console.warn('Could not play the music', error)
  })
}

/** Fades over to another track, or to silence. */
export function playMusic(id: MusicTrackId | null) {
  if (id === wanted) return
  wanted = id
  void update()
}

useSettingsStore.subscribe(({ sound, volumes }, previous) => {
  if (sound !== previous.sound || volumes !== previous.volumes) void update()
})
