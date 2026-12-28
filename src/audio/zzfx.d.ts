declare module 'zzfx' {
  /** Importing the module creates `audioContext` at once. */
  export const ZZFX: {
    sampleRate: number
    audioContext: AudioContext
    /** Mono samples. The parameters are in the order of `LAYER_DEFAULTS` in `render-sound.ts`. */
    buildSamples: (...parameters: number[]) => Float32Array
  }
}
