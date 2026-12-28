const DURATION = 1.6
/** The time until the first walls answer, in seconds. */
const PRE_DELAY = 0.018
/** The echo gets darker while it fades, like in a hall with velvet curtains. In hertz. */
const BRIGHTNESS = { start: 3600, end: 700 }

/** The brightness changes in steps of this many samples, which is much faster to calculate. */
const BLOCK = 64

/** The echo of a palace hall: fading noise without its highest tones, different on each side. */
export function createHallEcho(context: BaseAudioContext): AudioBuffer {
  const { sampleRate } = context
  const start = Math.round(PRE_DELAY * sampleRate)
  const length = Math.round(DURATION * sampleRate)
  const buffer = context.createBuffer(2, start + length, sampleRate)

  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const samples = buffer.getChannelData(channel)
    let smooth = 0
    for (let block = 0; block < length; block += BLOCK) {
      const progress = block / length
      const cutoff = BRIGHTNESS.start * (BRIGHTNESS.end / BRIGHTNESS.start) ** progress
      const speed = 1 - Math.exp((-2 * Math.PI * cutoff) / sampleRate)
      // About 60 dB quieter at the end.
      const volume = Math.exp(-6.9 * progress) * (1 - progress)
      for (let index = block; index < Math.min(block + BLOCK, length); index++) {
        smooth += speed * (Math.random() * 2 - 1 - smooth)
        samples[start + index] = smooth * volume
      }
    }
  }
  return buffer
}
