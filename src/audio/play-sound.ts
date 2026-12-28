import { soundEngine, type PlayOptions } from '@/audio/sound-engine'
import type { SoundId } from '@/audio/sound-presets'
import { useSettingsStore } from '@/stores/settings-store'

/** Something that can be clicked. The game explains itself why a disabled part does nothing. */
const CONTROLS = 'button, a[href], [role="option"], input[type="range"]'

let playCount = 0

/** Does nothing when the player turned the sound off. */
export function playSound(id: SoundId, options?: PlayOptions) {
  if (!useSettingsStore.getState().sound) return
  playCount++
  soundEngine.play(id, options)
}

/** Gives the volumes of the player to the sound engine. */
export function applyVolumes() {
  const { master, effects, music } = useSettingsStore.getState().volumes
  soundEngine.setVolume('master', master)
  soundEngine.setVolume('effects', effects)
  soundEngine.setVolume('music', music)
}

/** Every click on a control has a sound: its own, or else a tap. */
function handleClick({ target }: MouseEvent) {
  const control = target instanceof Element && target.closest<HTMLElement>(CONTROLS)
  if (!control || control.closest('[aria-disabled="true"], [data-silent]')) return
  // The sound of an action often starts when React has shown its result, right after the click.
  const before = playCount
  setTimeout(() => {
    if (playCount !== before) return
    playSound(control.getAttribute('role') === 'switch' ? 'ui-toggle' : 'ui-tap')
  })
}

/** Call this once, after the settings are restored. Nothing loads before the first gesture. */
export function initSounds() {
  applyVolumes()
  const start = () => {
    soundEngine.start()
    void soundEngine.prerender()
  }
  if (useSettingsStore.getState().sound) start()

  useSettingsStore.subscribe(({ sound, volumes }, previous) => {
    if (volumes !== previous.volumes) applyVolumes()
    if (sound === previous.sound) return
    if (sound) start()
    else soundEngine.stopAll()
  })
  // In the capture phase, so the count is from before the action.
  document.addEventListener('click', handleClick, { capture: true })
}
