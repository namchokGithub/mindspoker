import { useEffect, useState } from 'react'

import { musicPlayer } from '@/audio/music/music-player'
import type { MusicTrackId } from '@/audio/music/music-types'
import { applySavedTracks } from '@/features/audio-playground/playground-store'

export interface MusicStatus {
  id: MusicTrackId
  isLoading: boolean
  hasFailed: boolean
}

export function useMusic() {
  /** Null while no music plays. */
  const [status, setStatus] = useState<MusicStatus | null>(null)

  useEffect(() => {
    applySavedTracks()
    return () => musicPlayer.stop()
  }, [])

  const play = async (id: MusicTrackId) => {
    setStatus({ id, isLoading: true, hasFailed: false })
    // Another track may have been chosen, or the music stopped, while this one loads.
    const finish = (hasFailed: boolean) =>
      setStatus((latest) => (latest?.id === id ? { id, isLoading: false, hasFailed } : latest))
    try {
      await musicPlayer.play(id)
      finish(false)
    } catch (error) {
      console.warn('Could not play the music', error)
      finish(true)
    }
  }

  const stop = () => {
    musicPlayer.stop()
    setStatus(null)
  }

  return { status, play, stop }
}
