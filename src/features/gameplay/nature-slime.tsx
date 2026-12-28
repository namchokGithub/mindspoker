import { useReducedMotionConfig } from 'motion/react'
import { useImperativeHandle, useRef, type Ref } from 'react'

import { LottiePlayer, type LottiePlayerHandle } from '@/components/lottie-player'

/** What the slime answers to: a new hand, the old hand, a tap without cards, or a better hand. */
export type SlimeReaction = 'remember' | 'recall' | 'ask' | 'cheer'

export interface NatureSlimeHandle {
  react: (reaction: SlimeReaction) => void
}

interface ReactionStyle {
  /** How high it hops, as a part of its height. Missing when it shakes its head instead. */
  hop?: number
  leaves: number
  sparks: number
}

const reactions: Record<SlimeReaction, ReactionStyle> = {
  remember: { hop: 0.22, leaves: 7, sparks: 4 },
  recall: { hop: 0.12, leaves: 3, sparks: 0 },
  cheer: { hop: 0.1, leaves: 0, sparks: 4 },
  ask: { leaves: 0, sparks: 0 },
}

const SVG = 'http://www.w3.org/2000/svg'

/** Leaves and sparks that fly up in a fan and fade away. */
function throwParticles(layer: HTMLElement, { leaves, sparks }: ReactionStyle) {
  const size = layer.offsetWidth
  const count = leaves + sparks
  for (let index = 0; index < count; index++) {
    const isLeaf = index < leaves
    const particle = document.createElementNS(SVG, 'svg')
    const use = document.createElementNS(SVG, 'use')
    use.setAttribute('href', isLeaf ? '#ns-particle' : '#ns-spark')
    particle.append(use)
    const width = size * (isLeaf ? 0.2 : 0.14)
    particle.setAttribute('width', `${width}`)
    particle.setAttribute('height', `${width}`)
    particle.style.cssText = `position:absolute;left:calc(50% - ${width / 2}px);top:45%;opacity:0`
    layer.append(particle)

    // Leaves and sparks each fill the whole fan, from the left to the right.
    const place = isLeaf ? (index + 0.5) / leaves : (index - leaves + 0.5) / sparks
    const x = (place - 0.5) * size * (isLeaf ? 1.5 : 1.15)
    const y = -size * (isLeaf ? 0.6 - Math.abs(place - 0.5) * 0.5 : 0.75)
    const turn = (place - 0.5) * 300
    const animation = particle.animate(
      [
        { transform: 'translate(0, 0) scale(0.3)', opacity: 0 },
        {
          transform: `translate(${x * 0.7}px, ${y}px) rotate(${turn * 0.5}deg)`,
          opacity: 1,
          offset: 0.35,
        },
        {
          transform: `translate(${x}px, ${isLeaf ? y * 0.25 : y * 1.15}px) rotate(${turn}deg) scale(${isLeaf ? 0.8 : 0.2})`,
          opacity: 0,
        },
      ],
      {
        duration: isLeaf ? 1000 : 700,
        delay: (index % 4) * 40,
        easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)',
        fill: 'backwards',
      },
    )
    const remove = () => particle.remove()
    animation.onfinish = remove
    animation.oncancel = remove
  }
}

interface NatureSlimeProps {
  ref: Ref<NatureSlimeHandle>
  className?: string
}

/**
 * The slime of nature, in the style of the logo. It is the animation of the logo with other colors,
 * and hair instead of the hat. It moves by itself now and then, and the parent tells it when to
 * react. Without motion, it stays still.
 */
export function NatureSlime({ ref, className }: NatureSlimeProps) {
  const isStill = useReducedMotionConfig() === true
  const rootRef = useRef<HTMLSpanElement>(null)
  const bodyRef = useRef<HTMLSpanElement>(null)
  const glowRef = useRef<HTMLSpanElement>(null)
  const playerRef = useRef<LottiePlayerHandle>(null)
  const particlesRef = useRef<HTMLSpanElement>(null)

  useImperativeHandle(ref, () => ({
    react: (reaction) => {
      const root = rootRef.current
      if (isStill || !root) return
      const style = reactions[reaction]
      const { hop } = style
      if (hop === undefined) {
        bodyRef.current!.animate(
          { rotate: ['0deg', '-7deg', '6deg', '-4deg', '0deg'] },
          { duration: 450, easing: 'ease-in-out' },
        )
        return
      }
      bodyRef.current!.animate(
        [
          { transform: 'none' },
          { transform: 'scale(1.1, 0.86)', offset: 0.15 },
          { transform: `translateY(${-hop * 100}%) scale(0.94, 1.08)`, offset: 0.42 },
          { transform: 'scale(1.09, 0.88)', offset: 0.68 },
          { transform: 'scale(0.98, 1.03)', offset: 0.85 },
          { transform: 'none' },
        ],
        { duration: 650, easing: 'ease-out' },
      )
      // Its own animation goes on from there: the hair and the leaf swing, and it blinks.
      playerRef.current?.replay()
      if (reaction === 'remember')
        glowRef.current!.animate(
          { opacity: [0, 0.9, 0], transform: ['scale(0.6)', 'scale(1.15)', 'scale(1.35)'] },
          { duration: 800, easing: 'ease-out' },
        )
      // Rapid taps must not fill the table with leaves.
      if (particlesRef.current!.childElementCount < 12) throwParticles(particlesRef.current!, style)
    },
  }))

  return (
    <span
      ref={rootRef}
      data-nature-slime
      aria-hidden
      className={`relative block ${className ?? ''}`}
    >
      <span
        ref={glowRef}
        className="absolute inset-0 rounded-full bg-radial from-leaf/80 to-transparent to-70% opacity-0"
      />
      <span ref={bodyRef} className="relative block origin-bottom">
        {/* The picture has empty room around the slime. */}
        <LottiePlayer
          ref={playerRef}
          animation="nature-slime.json"
          picture="nature-slime.webp"
          size={320}
          pause={6000}
          className="-mx-[5%] -mt-[16%] -mb-[5%] aspect-square drop-shadow-md motion-safe:animate-breathe"
        />
      </span>
      <svg className="absolute size-0">
        <defs>
          <linearGradient id="ns-leaf" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#b4ec6a" />
            <stop offset=".55" stopColor="#4fa84a" />
            <stop offset="1" stopColor="#1f6a42" />
          </linearGradient>
          <symbol id="ns-particle" viewBox="0 0 24 24">
            <path
              fill="url(#ns-leaf)"
              stroke="#1f5a3a"
              strokeWidth="1.4"
              d="M3 21C1 9 9 2 22 2c0 13-7 21-19 19z"
            />
            <path fill="none" stroke="#e6ffb8" strokeWidth="1.4" d="M6 18C9 12 13 8 18 6" />
          </symbol>
          <symbol id="ns-spark" viewBox="0 0 24 24">
            <path
              fill="#fff6cf"
              d="M12 0c1 8 4 11 12 12-8 1-11 4-12 12-1-8-4-11-12-12C8 11 11 8 12 0z"
            />
          </symbol>
        </defs>
      </svg>
      {/* Always empty for React. */}
      <span ref={particlesRef} className="pointer-events-none absolute inset-0" />
    </span>
  )
}
