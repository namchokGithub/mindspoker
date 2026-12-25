// Creates every sound effect in public/audio. Run: node scripts/generate-sounds.js
import { Buffer } from 'node:buffer'
import { writeFileSync } from 'node:fs'
import { URL } from 'node:url'

const SAMPLE_RATE = 22050

/** A soft bell: a sine with a quieter octave, fading out. */
function tone(frequency, start, duration, volume) {
  return (time) => {
    const t = time - start
    if (t < 0 || t > duration) return 0
    const attack = Math.min(t / 0.005, 1)
    const fade = Math.exp((-5 * t) / duration) * (1 - t / duration)
    const wave = Math.sin(2 * Math.PI * frequency * t) + 0.3 * Math.sin(4 * Math.PI * frequency * t)
    return volume * attack * fade * wave
  }
}

/** Filtered noise, like a card sliding on a table. */
function slide(duration, volume) {
  let seed = 1
  let smooth = 0
  return (time) => {
    seed = (seed * 16807) % 2147483647
    smooth += 0.35 * ((seed / 2147483647) * 2 - 1 - smooth)
    return time > duration ? 0 : volume * smooth * Math.sin((Math.PI * time) / duration)
  }
}

const sounds = {
  select: [0.08, [tone(880, 0, 0.08, 0.25)]],
  slide: [0.16, [slide(0.16, 0.7)]],
  chips: [0.18, [tone(523, 0, 0.18, 0.35)]],
  multiplier: [0.28, [tone(784, 0, 0.28, 0.3), tone(1175, 0.03, 0.25, 0.2)]],
  reward: [0.5, [tone(659, 0, 0.3, 0.3), tone(988, 0.1, 0.4, 0.3)]],
  win: [
    0.9,
    [523, 659, 784, 1047].map((frequency, index) => tone(frequency, index * 0.11, 0.55, 0.3)),
  ],
  lose: [0.9, [392, 330, 262].map((frequency, index) => tone(frequency, index * 0.18, 0.5, 0.3))],
}

for (const [name, [duration, voices]] of Object.entries(sounds)) {
  const length = Math.round(duration * SAMPLE_RATE)
  const file = Buffer.alloc(44 + length * 2)
  file.write('RIFF', 0)
  file.writeUInt32LE(36 + length * 2, 4)
  file.write('WAVEfmt ', 8)
  file.writeUInt32LE(16, 16)
  file.writeUInt16LE(1, 20) // PCM
  file.writeUInt16LE(1, 22) // Mono
  file.writeUInt32LE(SAMPLE_RATE, 24)
  file.writeUInt32LE(SAMPLE_RATE * 2, 28)
  file.writeUInt16LE(2, 32)
  file.writeUInt16LE(16, 34)
  file.write('data', 36)
  file.writeUInt32LE(length * 2, 40)
  for (let i = 0; i < length; i++) {
    const sample = voices.reduce((sum, voice) => sum + voice(i / SAMPLE_RATE), 0)
    file.writeInt16LE(Math.round(Math.max(-1, Math.min(1, sample)) * 32767), 44 + i * 2)
  }
  writeFileSync(new URL(`../public/audio/${name}.wav`, import.meta.url), file)
}
