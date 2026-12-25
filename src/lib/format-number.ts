// The same in every language, because long compact units do not fit in the stats.
const full = new Intl.NumberFormat('en', { maximumFractionDigits: 2 })
// Rounds down, so a score never looks like it has reached the target too early.
const compact = new Intl.NumberFormat('en', {
  notation: 'compact',
  maximumSignificantDigits: 4,
  roundingMode: 'floor',
})

export function formatNumber(value: number): string {
  return full.format(value)
}

/** For narrow places, where a long endless score does not fit. */
export function formatCompact(value: number): string {
  return value < 100_000 ? full.format(value) : compact.format(value)
}
