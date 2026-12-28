import { useReducedMotionConfig } from 'motion/react'
import { useImperativeHandle, useRef, type Ref } from 'react'

import { cn } from '@/lib/utils'

/** What the ring answers to: a new hand, the old hand, a tap without cards, or a better hand. */
export type RingReaction = 'remember' | 'recall' | 'ask' | 'cheer'

export interface SummoningRingHandle {
  react: (reaction: RingReaction) => void
}

/** How much power each reaction releases, from 0 to 1. A tap without cards only flickers. */
const powers: Record<RingReaction, number> = { remember: 1, recall: 0.5, cheer: 0.7, ask: 0 }

const TURN = Math.PI * 2
const SVG = 'http://www.w3.org/2000/svg'
const STAR = 'M0-10C.8-2.6 2.6-.8 10 0 2.6.8.8 2.6 0 10-.8 2.6-2.6.8-10 0-2.6-.8-.8-2.6 0-10z'

const getPoint = (radius: number, part: number) =>
  `${(Math.sin(part * TURN) * radius).toFixed(2)} ${(-Math.cos(part * TURN) * radius).toFixed(2)}`

/** An upright stroke of a broad pen, with a diamond at both ends. */
const stem = (x: number, top: number, bottom: number) =>
  `M${x} ${top}l1.5 1.7-.4.5V${bottom - 2.2}l.4.5L${x} ${bottom}l-1.5-1.7.4-.5V${top + 2.2}l-.4-.5z`

/** Letters of no real alphabet, 16 high: the strokes of the pen, and the thin lines between them. */
const letters = [
  { fill: stem(-2.4, -8, 8) + stem(2.4, -5, 8), line: 'M-2.4-4L2.4-7M-2.4 7L2.4 4' },
  { fill: stem(-2.6, -8, 6) + stem(2.6, -8, 8), line: 'M-2.6 5L2.6-1M-4.4 1H4.4' },
  { fill: stem(0, -8, 8), line: 'M-3.4-5C-1-8 1-3 3.4-6M-3.4 5C-1 2 1 7 3.4 4' },
  { fill: stem(-2.6, -5, 5) + stem(2.6, -8, 5), line: 'M-2.6-4L2.6-7M-2.6 4L0 8 2.6 4' },
  { fill: stem(-3.4, -6, 8) + stem(0, -8, 6) + stem(3.4, -6, 8), line: 'M-3.4-4L0-7 3.4-4' },
  { fill: stem(-2.2, -8, 1) + stem(2.2, -1, 8), line: 'M-2.2-7L3.6-5M-2.2 0L2.2 0M2.2 7L-3.6 5' },
  { fill: stem(-2.4, -6, 8) + stem(2.4, -6, 2), line: 'M-2.4-5L0-8 2.4-5M-2.4 3L2.4 1 4 6' },
]
const LETTER_COUNT = 26

/** A circle of light with small corners, as if it was forged. */
const forgedRing =
  Array.from({ length: 16 }, (_, index) => {
    const radius = 57 + 1.1 * Math.sin(index * 2.4)
    return `${index ? 'L' : 'M'}${getPoint(radius, index / 16)}`
  }).join('') + 'z'

/** Thin wedges from the middle, some of them past the runes. */
const rays = Array.from({ length: 28 }, (_, index) => {
  const part = index / 28 + 0.012 * Math.sin(index * 5.1)
  const length = [112, 62, 88, 50][index % 4] + 8 * Math.sin(index * 3.3)
  const width = index % 4 ? 1.3 : 2.2
  return `M${getPoint(width, part - 0.25)}L${getPoint(length, part)}L${getPoint(width, part + 0.25)}z`
}).join('')

/** Dust in the light: the place around the middle, the distance, and the size. */
const motes = Array.from({ length: 16 }, (_, index) => ({
  part: (index * 0.618) % 1,
  distance: 16 + ((index * 7) % 30),
  size: 1.2 + (index % 3) * 0.9,
}))

/** Stars that fly out of the ring and fade, like those of the sigils on the table. */
function throwStars(layer: HTMLElement, power: number) {
  const size = layer.offsetWidth
  const count = Math.round(12 * power)
  for (let index = 0; index < count; index++) {
    const star = document.createElementNS(SVG, 'svg')
    const path = document.createElementNS(SVG, 'path')
    path.setAttribute('d', STAR)
    path.setAttribute('fill', index % 3 ? '#fff3c9' : '#c8f58c')
    star.append(path)
    star.setAttribute('viewBox', '-10 -10 20 20')
    const width = size * (0.09 + 0.05 * (index % 3))
    star.style.cssText = `position:absolute;width:${width}px;left:calc(50% - ${width / 2}px);top:calc(50% - ${width / 2}px);opacity:0`
    layer.append(star)

    const part = (index + 0.5) / count
    const place = (distance: number, turn: number) => {
      const angle = (part + turn) * TURN
      return `translate(${Math.sin(angle) * distance * size}px, ${-Math.cos(angle) * distance * size}px)`
    }
    const reach = 0.68 + 0.14 * (index % 3)
    const animation = star.animate(
      [
        { transform: `${place(0.3, 0)} scale(0.4)`, opacity: 0 },
        { transform: `${place(reach * 0.85, 0.05)} scale(1)`, opacity: 1, offset: 0.35 },
        { transform: `${place(reach, 0.08)} scale(0.2)`, opacity: 0 },
      ],
      { duration: 900, delay: (index % 4) * 50, easing: 'ease-out', fill: 'backwards' },
    )
    const remove = () => star.remove()
    animation.onfinish = remove
    animation.oncancel = remove
  }
}

const layerClass = 'absolute inset-0 size-full overflow-visible'

interface SummoningRingProps {
  ref: Ref<SummoningRingHandle>
  /** It is awake while it holds a hand, and faint without one. */
  isAwake: boolean
  className?: string
}

/**
 * A magic ring with a star of light inside, which acts like the sigils on the table. It is faint at
 * rest and wakes up when it holds a hand. The parent tells it when to release its power. Without
 * motion, only its light changes.
 */
export function SummoningRing({ ref, isAwake, className }: SummoningRingProps) {
  const isStill = useReducedMotionConfig() === true
  const rootRef = useRef<HTMLSpanElement>(null)
  const runesRef = useRef<HTMLSpanElement>(null)
  const raysRef = useRef<HTMLSpanElement>(null)
  const flashRef = useRef<HTMLSpanElement>(null)
  const echoRef = useRef<SVGSVGElement>(null)
  const starsRef = useRef<HTMLSpanElement>(null)

  useImperativeHandle(ref, () => ({
    react: (reaction) => {
      const root = rootRef.current
      if (isStill || !root) return
      const power = powers[reaction]
      if (power === 0) {
        root.animate(
          { opacity: [1, 0.4, 1, 0.55, 1], rotate: ['0deg', '-6deg', '5deg', '-3deg', '0deg'] },
          { duration: 450, easing: 'ease-in-out' },
        )
        return
      }
      // A whole turn, so it ends where it was.
      runesRef.current!.animate(
        { rotate: ['0deg', '360deg'] },
        { duration: 2200 - 700 * power, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' },
      )
      raysRef.current!.animate(
        [
          { transform: 'scale(0.5)' },
          { transform: `scale(${1.1 + 0.3 * power})`, offset: 0.3 },
          { transform: 'none' },
        ],
        { duration: 900, easing: 'ease-out' },
      )
      flashRef.current!.animate({ opacity: [0, power, 0] }, { duration: 900, easing: 'ease-out' })
      echoRef.current!.animate(
        [
          { opacity: 0.9 * power, transform: 'scale(1)' },
          { opacity: 0, transform: `scale(${1.15 + 0.4 * power})` },
        ],
        { duration: 900, easing: 'ease-out' },
      )
      // Rapid taps must not fill the table with stars.
      if (starsRef.current!.childElementCount < 12) throwStars(starsRef.current!, power)
    },
  }))

  return (
    <span
      ref={rootRef}
      data-summoning-ring
      aria-hidden
      className={cn('relative block aspect-square', className)}
    >
      <span
        className={cn(
          'absolute -inset-[22%] rounded-full bg-[radial-gradient(closest-side,#ffb84699,#c8742a55_55%,#3f9e6b40_78%,transparent)] transition-opacity duration-700',
          isAwake ? 'opacity-100' : 'opacity-40',
        )}
      />
      <span
        ref={flashRef}
        className="absolute -inset-[30%] rounded-full bg-[radial-gradient(closest-side,#fff6d8,#ffc65a99_45%,transparent)] opacity-0"
      />
      {/* Not faint, because it hides the lines of the table. */}
      <svg viewBox="-100 -100 200 200" className={layerClass}>
        <defs>
          <radialGradient id="sr-disc">
            <stop offset="0" stopColor="#a8641c" />
            <stop offset=".55" stopColor="#4a2415" />
            <stop offset="1" stopColor="#1d0f16" />
          </radialGradient>
          <radialGradient id="sr-ray" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="118">
            <stop offset="0" stopColor="#fffbe6" />
            <stop offset=".5" stopColor="#ffe08a" />
            <stop offset="1" stopColor="#ffb52e" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="sr-core">
            <stop offset="0" stopColor="#fffdf0" />
            <stop offset=".3" stopColor="#ffe9a0" stopOpacity=".9" />
            <stop offset="1" stopColor="#ffb52e" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle r="98" fill="url(#sr-disc)" />
        <circle r="97" fill="none" stroke="#e8b85e" strokeWidth="2" />
        <circle r="67" fill="none" stroke="#e8b85e" strokeWidth="1.4" />
      </svg>
      <span
        className={cn(
          'absolute inset-0 transition-opacity duration-700',
          isAwake ? 'opacity-100' : 'opacity-65',
        )}
      >
        <span ref={runesRef} className="absolute inset-0">
          <svg
            viewBox="-100 -100 200 200"
            className={cn(layerClass, 'motion-safe:animate-[spin_70s_linear_infinite]')}
          >
            {Array.from({ length: LETTER_COUNT }, (_, index) => {
              const { fill, line } = letters[(index * 3) % letters.length]
              return (
                <g
                  key={index}
                  transform={`rotate(${(index / LETTER_COUNT) * 360}) translate(0 -82) scale(1.42)`}
                >
                  <path d={fill} fill="#ffb347" />
                  <path d={line} fill="none" stroke="#ffb347" strokeWidth="0.9" />
                </g>
              )
            })}
          </svg>
        </span>
        <svg
          viewBox="-100 -100 200 200"
          className={cn(
            layerClass,
            'motion-safe:animate-[spin_50s_linear_infinite] motion-safe:[animation-direction:reverse]',
          )}
        >
          <g fill="none" strokeLinejoin="round">
            <path d={forgedRing} stroke="#ff9d2e" strokeOpacity=".35" strokeWidth="17" />
            <path d={forgedRing} stroke="#ffd98a" strokeOpacity=".7" strokeWidth="11" />
            <path d={forgedRing} stroke="#fff8e0" strokeWidth="7" />
          </g>
          {motes.map(({ part, distance, size }, index) => (
            <circle
              key={index}
              r={size}
              transform={`translate(${getPoint(distance, part)})`}
              fill="#ffdf8f"
              fillOpacity=".6"
            />
          ))}
        </svg>
      </span>
      {/* A comet that runs along the runes, as on the sigils. */}
      <span
        className={cn(
          'absolute inset-[1%] rounded-full bg-[conic-gradient(transparent_72%,#ffe9a0b3_97%,#fff8e0_99%,transparent)] mask-[radial-gradient(closest-side,transparent_93%,#000_94.5%)] transition-opacity duration-700 motion-safe:animate-[spin_5s_linear_infinite]',
          isAwake && !isStill ? 'opacity-100' : 'opacity-0',
        )}
      />
      <span
        className={cn(
          'absolute inset-0 transition-[opacity,scale] duration-700',
          isAwake ? 'opacity-100' : 'scale-60 opacity-60',
        )}
      >
        <span ref={raysRef} className="absolute inset-0">
          <svg
            viewBox="-100 -100 200 200"
            className={cn(layerClass, 'motion-safe:animate-[spin_90s_linear_infinite]')}
          >
            <path d={rays} fill="url(#sr-ray)" />
            <circle r="34" fill="url(#sr-core)" />
          </svg>
        </span>
      </span>
      <svg ref={echoRef} viewBox="-100 -100 200 200" className={cn(layerClass, 'opacity-0')}>
        <circle r="97" fill="none" stroke="#ffe9a0" strokeWidth="3" />
        <path d={forgedRing} fill="none" stroke="#fff8e0" strokeWidth="4" />
      </svg>
      {/* Always empty for React. */}
      <span ref={starsRef} className="pointer-events-none absolute inset-0" />
    </span>
  )
}
