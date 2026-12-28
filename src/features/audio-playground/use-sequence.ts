import { useEffect, useRef, useState } from 'react'

import { soundEngine } from '@/audio/sound-engine'
import type { SoundId } from '@/audio/sound-presets'
import { getPreset } from '@/features/audio-playground/playground-store'
import type { Sequence } from '@/features/audio-playground/sequences'

export interface RunningSequence {
  id: string
  /** The sound that started last. */
  soundId?: SoundId
}

/** Used until the sounds can be rendered. */
const UNKNOWN_DURATION = 1

function getDuration(id: SoundId) {
  const rendered = soundEngine.getSamples(getPreset(id))
  return rendered ? rendered.samples.length / rendered.rate : UNKNOWN_DURATION
}

/** Plays several sounds with the timing of the game. Starting one ends the one before. */
export function useSequence() {
  const [running, setRunning] = useState<RunningSequence | null>(null)
  const timers = useRef(new Set<number>())
  /** Changes with every start and stop, so a start that still waits can see that it is over. */
  const run = useRef(0)

  const clear = () => {
    run.current++
    timers.current.forEach(clearTimeout)
    timers.current.clear()
  }
  useEffect(() => clear, [])

  const start = async ({ id, createSteps }: Sequence) => {
    clear()
    const current = run.current
    soundEngine.stopAll()
    setRunning({ id })
    await soundEngine.ready
    if (run.current !== current) return

    const steps = createSteps(getDuration)
    const wait = (seconds: number, action: () => void) =>
      timers.current.add(window.setTimeout(action, seconds * 1000))
    for (const step of steps) {
      wait(step.at, () => {
        soundEngine.preview(getPreset(step.id), { pitch: step.pitch })
        setRunning({ id, soundId: step.id })
      })
    }
    const last = steps.reduce((latest, step) => (step.at > latest.at ? step : latest))
    wait(last.at + getDuration(last.id), () => setRunning(null))
  }

  const stop = () => {
    clear()
    setRunning(null)
  }

  return { running, start, stop }
}
