const NOTES = ['A', 'A♯', 'B', 'C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯']

/** The distance to the A of 440 Hz. */
export const getSemitones = (frequency: number) => 12 * Math.log2(Math.max(frequency, 1) / 440)

export const getFrequency = (semitones: number) => Math.round(44000 * 2 ** (semitones / 12)) / 100

/** Such as D5, or D5 +20 when the frequency is 20 cents too high. */
export function getNoteName(frequency: number): string {
  const semitones = getSemitones(frequency)
  const nearest = Math.round(semitones)
  const cents = Math.round((semitones - nearest) * 100)
  // Octaves start at C, which is 9 semitones below A.
  const octave = 4 + Math.floor((nearest + 9) / 12)
  const name = `${NOTES[((nearest % 12) + 12) % 12]}${octave}`
  return cents === 0 ? name : `${name} ${cents > 0 ? '+' : ''}${cents}`
}
