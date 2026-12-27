export interface Point {
  x: number
  y: number
}

/**
 * One view of the palace hall, as a camera at the origin looking along z. The hall is `2 * wallX`
 * wide. Coordinates of the hall have their own unit, and `focal` turns them into pixels.
 */
export interface PalaceFrame {
  id: 'wide' | 'tall'
  width: number
  height: number
  /** How many pixels one unit fills at a distance of one unit. */
  focal: number
  horizon: number
  eyeY: number
  wallX: number
  /** Distances of the column pairs, from far to near. The first pair stands at the end wall. */
  columnZs: number[]
  /** Where the columns end and the vault starts. */
  capitalY: number
  apexY: number
  /** The rose window in the end wall. */
  rose: { y: number; radius: number }
  chandeliers: { x: number; y: number; z: number }[]
  table: { y: number; radiusX: number; radiusY: number }
}

/** A page this narrow, or narrower, shows the tall view. Matches the media queries in PalaceHall. */
export const TALL_MAX_ASPECT_RATIO = 3 / 4

export const wideFrame: PalaceFrame = {
  id: 'wide',
  width: 1600,
  height: 900,
  focal: 760,
  horizon: 640,
  eyeY: 1,
  wallX: 4.6,
  columnZs: [10, 7.9, 6.2, 4.9, 3.9],
  capitalY: 5.3,
  apexY: 9.2,
  rose: { y: 5.95, radius: 2.65 },
  chandeliers: [
    { x: -3.05, y: 5.1, z: 6.6 },
    { x: 3.05, y: 5.1, z: 6.6 },
  ],
  table: { y: 764, radiusX: 1080, radiusY: 250 },
}

export const tallFrame: PalaceFrame = {
  id: 'tall',
  width: 675,
  height: 900,
  focal: 640,
  horizon: 610,
  eyeY: 1,
  wallX: 2.75,
  columnZs: [10, 8.3, 6.9, 5.7, 4.7],
  capitalY: 6.1,
  apexY: 9.9,
  rose: { y: 6.65, radius: 2.15 },
  chandeliers: [],
  table: { y: 722, radiusX: 470, radiusY: 200 },
}

/** Where a point of the hall appears in the view. */
export function project(frame: PalaceFrame, x: number, y: number, z: number): Point {
  const scale = frame.focal / z
  return {
    x: frame.width / 2 + x * scale,
    y: frame.horizon - (y - frame.eyeY) * scale,
  }
}

export function getRose(frame: PalaceFrame): Point & { radius: number } {
  const [endZ] = frame.columnZs
  return {
    ...project(frame, 0, frame.rose.y, endZ),
    radius: (frame.rose.radius * frame.focal) / endZ,
  }
}

/** Places a frame on a page the way `xMidYMax slice` does, so the effects line up with the hall. */
export function fitFrame(pageWidth: number, pageHeight: number) {
  const frame = pageWidth / pageHeight <= TALL_MAX_ASPECT_RATIO ? tallFrame : wideFrame
  const scale = Math.max(pageWidth / frame.width, pageHeight / frame.height)
  return {
    frame,
    scale,
    left: (pageWidth - frame.width * scale) / 2,
    top: pageHeight - frame.height * scale,
  }
}
