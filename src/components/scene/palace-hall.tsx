import { memo, type ReactNode } from 'react'

import {
  getRose,
  project,
  tallFrame,
  wideFrame,
  type PalaceFrame,
  type Point,
} from '@/components/scene/palace-frame'
import { PalaceTable } from '@/components/scene/palace-table'
import { RoseWindow } from '@/components/scene/rose-window'

/** The still palace hall. It has to look finished alone, because the effects may never load. */
export const PalaceHall = memo(function PalaceHall() {
  return (
    <>
      <Hall frame={wideFrame} className="[@media(max-aspect-ratio:3/4)]:hidden" />
      <Hall frame={tallFrame} className="[@media_not_all_and_(max-aspect-ratio:3/4)]:hidden" />
    </>
  )
})

const SIDES = [-1, 1] as const

/** How much of the light at the far end reaches a distance, from 1 at the end wall to 0. */
function getLight(frame: PalaceFrame, z: number): number {
  const [far] = frame.columnZs
  const near = frame.columnZs.at(-1)!
  return Math.max(0, (z - near) / (far - near))
}

/** Stone under a light from 0 to 1. */
const stone = (light: number) =>
  `color-mix(in oklab, var(--hall-stone) ${Math.round(light * 100)}%, var(--hall-shadow))`

const toPoints = (points: Point[]) =>
  points.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
const toLine = (points: Point[]) => `M${toPoints(points)}`

/** The height of a pointed arch, from 1 at its middle to 0 at its sides. */
function getArchHeight(side: number): number {
  const lean = 0.6
  const rise = (offset: number) => Math.sqrt((1 + lean) ** 2 - (offset + lean) ** 2)
  return rise(Math.abs(side)) / rise(0)
}

/** Closer together near the sides, where the arch is steepest. */
const ARCH_STEPS = Array.from({ length: 25 }, (_, index) => -Math.cos((index / 24) * Math.PI))

interface ArchShape {
  halfWidth: number
  baseY: number
  springY: number
  apexY: number
}

/** A pointed opening on any wall. `place` puts a point of the wall in the view. */
function getArch(place: (offset: number, y: number) => Point, shape: ArchShape): Point[] {
  const { halfWidth, baseY, springY, apexY } = shape
  return [
    place(-halfWidth, baseY),
    ...ARCH_STEPS.map((side) =>
      place(side * halfWidth, springY + (apexY - springY) * getArchHeight(side)),
    ),
    place(halfWidth, baseY),
  ]
}

function Hall({ frame, className }: { frame: PalaceFrame; className: string }) {
  const { id, width, height, columnZs } = frame
  const rose = getRose(frame)
  const url = (name: string) => `url(#hall-${id}-${name})`
  // The hall goes on past the last columns, behind the viewer.
  const bays = columnZs.map((far, index) => ({ far, near: columnZs[index + 1] ?? far * 0.6 }))

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMax slice"
      className={`absolute inset-0 size-full ${className}`}
    >
      <HallDefs frame={frame} />
      <rect width={width} height={height} fill="var(--hall-shadow)" />
      <EndWall frame={frame} url={url} />
      <Floor frame={frame} url={url} />
      <circle cx={rose.x} cy={rose.y} r={rose.radius * 2} fill={url('halo')} />
      <RoseWindow {...rose} />
      {bays.map(({ far, near }, index) => (
        <g key={far}>
          <Vault frame={frame} far={far} near={near} />
          {SIDES.map((side) => (
            <SideWall key={side} frame={frame} side={side} far={far} near={near} url={url} />
          ))}
          {SIDES.map((side) => (
            <Column key={side} frame={frame} side={side} z={far} url={url} />
          ))}
          {/* Lit air in front of each pair of columns, so distance fades into the light. */}
          {index < bays.length - 2 && (
            <circle cx={rose.x} cy={rose.y} r={rose.radius * (2.6 + index)} fill={url('haze')} />
          )}
        </g>
      ))}
      {frame.chandeliers.map((position) => (
        <Chandelier key={position.x} frame={frame} {...position} url={url} />
      ))}
      <PalaceTable frame={frame} />
      <rect width={width} height={height} fill={url('vignette')} />
    </svg>
  )
}

interface PartProps {
  frame: PalaceFrame
  url: (name: string) => string
}

function Stop({ at, color, opacity }: { at: number; color: string; opacity?: number }) {
  return <stop offset={at} stopColor={`var(--${color})`} stopOpacity={opacity} />
}

function HallDefs({ frame }: { frame: PalaceFrame }) {
  const id = (name: string) => `hall-${frame.id}-${name}`
  const glow = (name: string, stops: ReactNode) => (
    <radialGradient id={id(name)}>{stops}</radialGradient>
  )

  return (
    <defs>
      {glow(
        'halo',
        <>
          <Stop at={0} color="candle" opacity={0.6} />
          <Stop at={0.5} color="crimson" opacity={0.42} />
          <Stop at={0.72} color="crimson" opacity={0.12} />
          <Stop at={1} color="crimson" opacity={0} />
        </>,
      )}
      {glow(
        'haze',
        <>
          <Stop at={0} color="crimson" opacity={0} />
          <Stop at={0.4} color="crimson" opacity={0.05} />
          <Stop at={1} color="crimson" opacity={0} />
        </>,
      )}
      {glow(
        'lamp',
        <>
          <Stop at={0} color="gold-light" opacity={0.95} />
          <Stop at={0.12} color="candle" opacity={0.6} />
          <Stop at={0.4} color="candle" opacity={0.16} />
          <Stop at={1} color="crimson" opacity={0} />
        </>,
      )}
      <radialGradient id={id('wall')} cx="0.5" cy="0.45" r="0.62">
        <Stop at={0} color="hall-stone" />
        <Stop at={1} color="hall-shadow" />
      </radialGradient>
      <linearGradient id={id('portal')} x1="0" y1="0" x2="0" y2="1">
        <Stop at={0} color="crimson" opacity={0.7} />
        <Stop at={1} color="candle" opacity={0.85} />
      </linearGradient>
      <linearGradient id={id('glass')} x1="0" y1="0" x2="0" y2="1">
        <Stop at={0} color="crimson" opacity={0.9} />
        <Stop at={0.6} color="primary" opacity={0.75} />
        <Stop at={1} color="candle" opacity={0.8} />
      </linearGradient>
      {/* A round shaft, lit from the middle of the hall. */}
      <linearGradient id={id('shaft')}>
        <Stop at={0} color="hall-shadow" />
        <Stop at={0.3} color="hall-stone" />
        <Stop at={0.62} color="hall-stone" />
        <Stop at={0.8} color="gold" />
        <Stop at={0.9} color="crimson" />
        <Stop at={1} color="hall-shadow" />
      </linearGradient>
      <linearGradient id={id('gold')}>
        <Stop at={0} color="gold-deep" />
        <Stop at={0.45} color="gold" />
        <Stop at={0.75} color="gold-light" />
        <Stop at={1} color="gold-deep" />
      </linearGradient>
      <linearGradient id={id('floor')} x1="0" y1="0" x2="0" y2="1">
        <Stop at={0} color="hall-stone" />
        <Stop at={1} color="hall-shadow" />
      </linearGradient>
      <radialGradient id={id('vignette')} cx="0.5" cy="0.4" r="0.72">
        <Stop at={0.35} color="hall-shadow" opacity={0} />
        <Stop at={1} color="hall-shadow" opacity={0.85} />
      </radialGradient>
    </defs>
  )
}

function EndWall({ frame, url }: PartProps) {
  const [endZ] = frame.columnZs
  const onWall = (x: number, y: number) => project(frame, x, y, endZ)
  const wall = getArch(onWall, {
    halfWidth: frame.wallX,
    baseY: 0,
    springY: frame.capitalY,
    apexY: frame.apexY,
  })
  const courses = Array.from({ length: 22 }, (_, index) => 0.3 + index * 0.25).map((y) => [
    onWall(-frame.wallX, y),
    onWall(frame.wallX, y),
  ])
  const ledge = [
    onWall(-frame.wallX, frame.capitalY * 0.62),
    onWall(frame.wallX, frame.capitalY * 0.62),
  ]
  const portal = { halfWidth: 0.95, baseY: 0, springY: 1.6, apexY: 2.6 }
  const lancets = SIDES.flatMap((side) =>
    [0.42, 0.62, 0.82].map((part) => side * part * frame.wallX),
  )

  return (
    <>
      <polygon points={toPoints(wall)} fill={url('wall')} />
      <path d={courses.map(toLine).join('')} stroke="var(--hall-shadow)" strokeOpacity={0.4} />
      <path d={toLine(ledge)} stroke="var(--gold-deep)" strokeWidth={9} />
      <path d={toLine(ledge)} stroke="var(--gold)" strokeWidth={2} />
      {lancets.map((center) => {
        const lancet = getArch((offset, y) => onWall(center + offset, y), {
          halfWidth: frame.wallX * 0.065,
          baseY: 1.1,
          springY: 2.2,
          apexY: 2.95,
        })
        return (
          <polygon
            key={center}
            points={toPoints(lancet)}
            fill={url('glass')}
            stroke="var(--gold-deep)"
            strokeWidth={3}
          />
        )
      })}
      {[0.32, 0.16, 0].map((extra) => (
        <polygon
          key={extra}
          points={toPoints(
            getArch(onWall, {
              ...portal,
              halfWidth: portal.halfWidth + extra,
              apexY: portal.apexY + extra * 1.4,
            }),
          )}
          fill={extra === 0 ? url('portal') : stone(0.3 + extra)}
          stroke="var(--gold)"
          strokeWidth={1.5}
        />
      ))}
    </>
  )
}

function Floor({ frame, url }: PartProps) {
  const [endZ] = frame.columnZs
  const nearZ = 2.4
  const strip = (halfWidth: number) =>
    toPoints([
      project(frame, -halfWidth, 0, endZ),
      project(frame, halfWidth, 0, endZ),
      project(frame, halfWidth, 0, nearZ),
      project(frame, -halfWidth, 0, nearZ),
    ])
  const tileLines = [
    ...Array.from({ length: 11 }, (_, index) => (index / 5 - 1) * frame.wallX).map((x) => [
      project(frame, x, 0, endZ),
      project(frame, x, 0, nearZ),
    ]),
    ...Array.from({ length: 8 }, (_, index) => endZ * 0.84 ** index).map((z) => [
      project(frame, -frame.wallX, 0, z),
      project(frame, frame.wallX, 0, z),
    ]),
  ]

  return (
    <>
      <polygon points={strip(frame.wallX)} fill={url('floor')} />
      <path
        d={tileLines.map(toLine).join('')}
        stroke="var(--gold)"
        strokeOpacity={0.22}
        fill="none"
      />
      <polygon points={strip(1.2)} fill="var(--gold)" fillOpacity={0.7} />
      <polygon points={strip(1.1)} fill="var(--crimson)" />
    </>
  )
}

const VAULT_SIDES = ARCH_STEPS.filter((_, index) => index % 2 === 0)

/** The ceiling between two pairs of columns, with its ribs. */
function Vault({ frame, far, near }: { frame: PalaceFrame; far: number; near: number }) {
  const { wallX, capitalY, apexY } = frame
  const onVault = (side: number, z: number) =>
    project(frame, side * wallX, capitalY + (apexY - capitalY) * getArchHeight(side), z)
  const light = getLight(frame, far)
  const rib = VAULT_SIDES.map((side) => onVault(side, near))
  // The two ribs that cross above the middle of the bay.
  const crossing = SIDES.map((direction) =>
    VAULT_SIDES.map((side) => onVault(side, near + ((far - near) * (1 + side * direction)) / 2)),
  )
  const ribWidth = (frame.focal / near) * 0.13

  return (
    <>
      {VAULT_SIDES.slice(1).map((side, index) => {
        const previous = VAULT_SIDES[index]
        // Light climbs the sides of the vault and leaves its top dark.
        const height = Math.abs(side + previous) / 2
        return (
          <polygon
            key={side}
            points={toPoints([
              onVault(previous, far),
              onVault(side, far),
              onVault(side, near),
              onVault(previous, near),
            ])}
            fill={stone(0.06 + light * (0.2 + 0.4 * height ** 1.5))}
          />
        )
      })}
      {[...crossing, rib].map((line, index) => (
        <g key={index} fill="none" strokeLinejoin="round">
          <path d={toLine(line)} stroke={stone(0.1 + light * 0.5)} strokeWidth={ribWidth} />
          <path
            d={toLine(line)}
            stroke="var(--gold)"
            strokeOpacity={0.25 + light * 0.5}
            strokeWidth={ribWidth * 0.2}
          />
        </g>
      ))}
    </>
  )
}

/** One bay of a side wall: a tall arch with a glowing window in its shadow. */
function SideWall({
  frame,
  side,
  far,
  near,
  url,
}: PartProps & { side: number; far: number; near: number }) {
  const { wallX, capitalY } = frame
  const light = getLight(frame, far)
  const middle = (far + near) / 2
  const halfWidth = (far - near) / 2
  const onWall = (offset: number, y: number) => project(frame, side * wallX, y, middle + offset)
  const arch = (width: number, baseY: number, springY: number, apexY: number) =>
    getArch(onWall, { halfWidth: halfWidth * width, baseY, springY, apexY })

  return (
    <>
      <polygon
        points={toPoints([
          onWall(-halfWidth, 0),
          onWall(halfWidth, 0),
          onWall(halfWidth, capitalY + 0.1),
          onWall(-halfWidth, capitalY + 0.1),
        ])}
        fill={stone(0.12 + light * 0.4)}
      />
      <polygon
        points={toPoints(arch(0.78, 0, capitalY * 0.6, capitalY * 0.88))}
        fill="var(--hall-shadow)"
        stroke="var(--gold)"
        strokeOpacity={0.25 + light * 0.45}
        strokeWidth={2.5}
      />
      <polygon
        points={toPoints(arch(0.42, capitalY * 0.24, capitalY * 0.56, capitalY * 0.76))}
        fill={url('glass')}
        fillOpacity={0.45 + light * 0.4}
        stroke="var(--gold-deep)"
        strokeWidth={3}
      />
      <path
        d={`${toLine([onWall(0, capitalY * 0.24), onWall(0, capitalY * 0.75)])}${toLine([
          onWall(-halfWidth * 0.42, capitalY * 0.42),
          onWall(halfWidth * 0.42, capitalY * 0.42),
        ])}`}
        stroke="var(--hall-shadow)"
        strokeWidth={3}
      />
    </>
  )
}

/** Half the width of a column shaft, in hundredths of a unit like the rest of its drawing. */
const SHAFT = 34

function Column({ frame, side, z, url }: PartProps & { side: number; z: number }) {
  const foot = project(frame, side * frame.wallX, 0, z)
  const scale = frame.focal / z / 100
  const top = -frame.capitalY * 100
  const shadow = 0.68 * (1 - getLight(frame, z))
  const outline = `M${-SHAFT - 16} 0v-22l10-8v-14h6V${top + 74}q-2-34-24-54V${top}H${SHAFT + 24}v20q-22 20-24 54V-44h6v14l10 8V0Z`
  const lampY = top * 0.62

  return (
    // Mirrored, so the lit side of every column faces the middle of the hall.
    <g transform={`translate(${foot.x} ${foot.y}) scale(${-side * scale} ${scale})`}>
      <path d={outline} fill={url('shaft')} />
      <path
        d={[-20, -6, 8, 20].map((x) => `M${x} -46V${top + 76}`).join('')}
        stroke="var(--hall-shadow)"
        strokeOpacity={0.45}
        strokeWidth={3}
      />
      {[-44, -52, top * 0.34, top * 0.36, top + 74].map((y) => (
        <rect
          key={y}
          x={-SHAFT - 3}
          y={y - 6}
          width={SHAFT * 2 + 6}
          height={7}
          fill={url('gold')}
        />
      ))}
      {/* The capital: two rows of leaves under a slab. */}
      <path
        d={`M${-SHAFT} ${top + 66}q-2-30-22-46H${SHAFT + 22}q-20 16-22 46Z`}
        fill={url('gold')}
      />
      <path
        d={[-38, -19, 0, 19, 38]
          .map((x) => `M${x} ${top + 24}q-12 16 ${-x * 0.2} 40q12-24 0-40`)
          .join('')}
        fill="var(--gold-deep)"
        fillOpacity={0.75}
      />
      <rect x={-SHAFT - 26} y={top - 2} width={SHAFT * 2 + 52} height={16} fill={url('gold')} />
      <path d={outline} fill="var(--hall-shadow)" fillOpacity={shadow} />
      <g transform={`translate(${SHAFT + 34} ${lampY})`}>
        <circle r={170} fill={url('lamp')} />
        <path
          d="M-34-52C-20-82 0-80 0-50M-34-20Q-14-26-14-58"
          fill="none"
          stroke="var(--gold-deep)"
          strokeWidth={5}
        />
        <path d="M-14-24H14L8 24H-8Z" fill="var(--gold-light)" />
        <path d="M-16-24Q-4-32 0-50 4-32 16-24ZM-10 24H10L0 40Z" fill="var(--gold)" />
        <path
          d="M-14-24L-8 24M14-24L8 24M-5-24L-3 24M5-24L3 24"
          stroke="var(--gold-deep)"
          strokeWidth={2.5}
        />
      </g>
    </g>
  )
}

const CANDLES = Array.from({ length: 10 }, (_, index) => {
  const angle = ((index + 0.5) / 10) * Math.PI * 2
  return { x: Math.cos(angle), y: Math.sin(angle) }
}).sort((a, b) => a.y - b.y)

function Chandelier({ frame, x, y, z, url }: PartProps & Point & { z: number }) {
  const center = project(frame, x, y, z)
  const scale = frame.focal / z / 100
  const chainTop = -center.y / scale

  return (
    <g transform={`translate(${center.x} ${center.y}) scale(${scale})`}>
      <circle r={210} fill={url('lamp')} />
      <path
        d={`M0 ${chainTop}V-70`}
        stroke="var(--gold-deep)"
        strokeWidth={5}
        strokeDasharray="9 4"
      />
      <path
        d="M0-70L-84 0M0-70L84 0M0-70L-38 16M0-70L38 16M0-70V44"
        stroke="var(--gold-deep)"
        strokeWidth={3}
      />
      <g fill="none">
        <ellipse rx={86} ry={20} stroke="var(--gold-deep)" strokeWidth={11} />
        <ellipse rx={86} ry={20} cy={-2} stroke={url('gold')} strokeWidth={6} />
      </g>
      <path d="M-13-74H13L7-58H-7ZM-14 30Q0 70 14 30Q0 18-14 30Z" fill={url('gold')} />
      {CANDLES.map((candle, index) => (
        <g key={index} transform={`translate(${candle.x * 86} ${candle.y * 20})`}>
          <path d="M-4-4V-24H4V-4Z" fill="var(--card-face)" />
          <path d="M0-46q9 12 0 20q-9-8 0-20Z" fill="var(--gold-light)" />
          <circle cy={-34} r={26} fill={url('lamp')} fillOpacity={0.7} />
        </g>
      ))}
    </g>
  )
}
