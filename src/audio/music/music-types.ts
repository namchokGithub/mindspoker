export type MusicTrackId = 'menu' | 'table' | 'opponent' | 'shop'

export interface MusicTrackInfo {
  id: MusicTrackId
  /** Beats per minute. */
  tempo: number
  /** The voices of the track, such as the bass, and their volume in decibels. */
  parts: { id: string; volume: number }[]
}

/** Only one track plays at a time. Nothing here needs a user gesture until `play`. */
export interface MusicPlayer {
  tracks: MusicTrackInfo[]
  /** Loads Tone.js the first time, then fades over from the track that plays. */
  play: (id: MusicTrackId) => Promise<void>
  /** Fades out. */
  stop: () => void
  /** From 0 to 1. Kept while nothing plays, and used by the next track. */
  setVolume: (volume: number) => void
  setTempo: (id: MusicTrackId, tempo: number) => void
  setPartVolume: (id: MusicTrackId, partId: string, volume: number) => void
}
