import type { LayerSettings, SoundPreset } from '@/audio/sound-types'

export type BuildSamples = (...parameters: number[]) => Float32Array

export const LAYER_DEFAULTS: LayerSettings = {
  volume: 1,
  frequency: 220,
  attack: 0,
  sustain: 0,
  release: 0.1,
  shape: 0,
  shapeCurve: 1,
  slide: 0,
  deltaSlide: 0,
  pitchJump: 0,
  pitchJumpTime: 0,
  repeatTime: 0,
  noise: 0,
  modulation: 0,
  bitCrush: 0,
  delay: 0,
  sustainVolume: 1,
  decay: 0,
  tremolo: 0,
  filter: 0,
}

/**
 * Mixes the layers of a sound. The same preset always gives the same samples, so they can be cached.
 * It pauses after each layer, because a long sound takes too much time for one frame on a phone.
 */
export function* renderLayers(
  preset: SoundPreset,
  buildSamples: BuildSamples,
  sampleRate: number,
): Generator<void, Float32Array<ArrayBuffer>, void> {
  const layers = []
  for (const { at = 0, ...settings } of preset.layers) {
    const layer = { ...LAYER_DEFAULTS, ...settings }
    const samples = buildSamples(
      1, // The volume is applied below, because ZzFX divides by it.
      0, // Random pitch, which would be the same for every play of a cached sound.
      layer.frequency,
      layer.attack,
      layer.sustain,
      layer.release,
      layer.shape,
      layer.shapeCurve,
      layer.slide,
      layer.deltaSlide,
      layer.pitchJump,
      layer.pitchJumpTime,
      layer.repeatTime,
      layer.noise,
      layer.modulation,
      layer.bitCrush,
      layer.delay,
      layer.sustainVolume,
      layer.decay,
      layer.tremolo,
      layer.filter / 2, // ZzFX doubles it.
    )
    layers.push({
      start: Math.round(at * sampleRate),
      volume: layer.volume * preset.volume,
      samples,
    })
    yield
  }

  const length = Math.max(1, ...layers.map(({ start, samples }) => start + samples.length))
  const mix = new Float32Array(length)
  for (const { start, volume, samples } of layers)
    samples.forEach((sample, index) => (mix[start + index] += sample * volume))
  return mix
}

/** The same without pauses. */
export function renderSound(
  preset: SoundPreset,
  buildSamples: BuildSamples,
  sampleRate: number,
): Float32Array<ArrayBuffer> {
  const layers = renderLayers(preset, buildSamples, sampleRate)
  let step = layers.next()
  while (!step.done) step = layers.next()
  return step.value
}
