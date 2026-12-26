// crypto.randomUUID is unavailable when testing on a phone over plain HTTP.
export function createRandomId(): string {
  const values = crypto.getRandomValues(new Uint32Array(2))
  return Array.from(values, (value) => value.toString(36)).join('')
}
