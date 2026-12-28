import { motion, useReducedMotionConfig, type Variants } from 'motion/react'
import { useId, useState, type ReactNode } from 'react'

import { cn } from '@/lib/utils'

interface PlayButtonProps {
  disabled: boolean
  /** True when no more cards can be selected. Light runs over the button once. */
  isComplete: boolean
  'aria-describedby'?: string
  onClick: () => void
  children: ReactNode
}

const plaque: Variants = {
  disabled: { scale: 1 },
  ready: { scale: 1 },
  hover: { scale: 1.03 },
  press: { scale: 0.96 },
}

const glow: Variants = {
  disabled: { opacity: 0 },
  ready: { opacity: 0.45 },
  hover: { opacity: 1 },
  press: { opacity: 0.8 },
}

/** The outline of the plaque, for the light on it. `--end` is the width of `PlaqueEnd`. */
const plaqueClip =
  '[clip-path:polygon(0_50%,calc(var(--end)*0.2)_35%,calc(var(--end)*0.5)_21%,calc(var(--end)*0.7)_7%,calc(var(--end)*0.9)_3%,calc(100%-var(--end)*0.9)_3%,calc(100%-var(--end)*0.7)_7%,calc(100%-var(--end)*0.5)_21%,calc(100%-var(--end)*0.2)_35%,100%_50%,calc(100%-var(--end)*0.2)_65%,calc(100%-var(--end)*0.5)_79%,calc(100%-var(--end)*0.7)_93%,calc(100%-var(--end)*0.9)_97%,calc(var(--end)*0.9)_97%,calc(var(--end)*0.7)_93%,calc(var(--end)*0.5)_79%,calc(var(--end)*0.2)_65%)]'

/**
 * The main button of the gameplay page: a golden plaque with the curves and lilies of the cards. Its
 * place and size are the same in every state.
 */
export function PlayButton({ disabled, isComplete, onClick, children, ...props }: PlayButtonProps) {
  const isStill = useReducedMotionConfig() === true
  const [playCount, setPlayCount] = useState(0)

  return (
    <motion.button
      type="button"
      disabled={disabled}
      onClick={() => {
        setPlayCount(playCount + 1)
        onClick()
      }}
      variants={plaque}
      initial={false}
      animate={disabled ? 'disabled' : 'ready'}
      whileHover={disabled ? undefined : 'hover'}
      whileTap={disabled ? undefined : 'press'}
      transition={{ type: 'spring', stiffness: 500, damping: 28 }}
      className="group/play relative isolate h-12 w-full cursor-pointer rounded-xl font-heading text-lg whitespace-nowrap [--end:1.75rem] wide:[--end:2.5rem] font-bold text-foreground outline-none select-none focus-visible:ring-3 focus-visible:ring-ring disabled:cursor-default wide:h-13 wide:text-xl [&:lang(en)]:max-[24rem]:text-sm [&:lang(en)]:phone-landscape:text-sm phone-landscape:max-[50rem]:[--end:1rem] [&:lang(en)]:phone-landscape:max-[50rem]:text-xs"
      {...props}
    >
      <motion.span
        aria-hidden
        variants={glow}
        transition={{ duration: 0.2 }}
        className="absolute inset-0 -z-20 blur-[0.4375rem]"
      >
        <span className={cn('absolute -inset-1 bg-gold', plaqueClip)} />
      </motion.span>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 flex transition-[filter] duration-300 group-disabled/play:brightness-60 group-disabled/play:saturate-30 motion-reduce:transition-none"
      >
        <PlaqueEnd />
        <span className="relative -mx-px flex-1 bg-linear-to-b from-primary from-45% to-[color-mix(in_oklab,var(--primary),var(--hall-shadow)_45%)] bg-size-[100%_calc(100%-4px)] bg-position-[0_2px] bg-no-repeat">
          <span className="absolute inset-x-0 top-px h-0.5 bg-gold-light" />
          <span className="absolute inset-x-0 bottom-px h-0.5 bg-gold" />
          <span className="absolute inset-x-0 top-[5px] h-px bg-gold/55" />
          <span className="absolute inset-x-0 bottom-[5px] h-px bg-gold/55" />
        </span>
        <PlaqueEnd className="-scale-x-100" />
        {['top-0 -translate-y-[35%]', 'bottom-0 translate-y-[35%]'].map((side) => (
          <svg
            key={side}
            viewBox="-8 -8 16 16"
            className={cn('absolute left-1/2 size-3.5 -translate-x-1/2', side)}
          >
            <path
              d="M0 -7.5Q1 -1 7.5 0Q1 1 0 7.5Q-1 1 -7.5 0Q-1 -1 0 -7.5Z"
              className="fill-gold-light stroke-gold-deep"
              strokeWidth={0.75}
            />
          </svg>
        ))}
      </span>
      {!isStill && (
        <span
          aria-hidden
          className={cn('pointer-events-none absolute inset-0 overflow-hidden', plaqueClip)}
        >
          {isComplete && (
            <motion.span
              initial={{ x: '-100%' }}
              animate={{ x: '320%' }}
              transition={{ duration: 0.7, ease: 'easeInOut' }}
              className="absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-transparent via-gold-light/75 to-transparent"
            />
          )}
          {playCount > 0 && (
            <motion.span
              key={playCount}
              initial={{ scaleX: 0.15, opacity: 1 }}
              animate={{ scaleX: 1.4, opacity: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="absolute inset-0 bg-radial from-foreground via-gold-light/80 via-30% to-transparent to-70%"
            />
          )}
        </span>
      )}
      <span className="relative transition-opacity text-shadow-[0_1px_2px_var(--hall-shadow)] group-disabled/play:opacity-60">
        {children}
      </span>
    </motion.button>
  )
}

/** The left end, which curves to a point, with a lily. */
function PlaqueEnd({ className }: { className?: string }) {
  const id = useId()

  return (
    <svg
      viewBox="0 0 40 52"
      preserveAspectRatio="none"
      fill="none"
      className={cn('h-full w-(--end) shrink-0', className)}
    >
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.45" stopColor="var(--primary)" />
        <stop offset="1" stopColor="color-mix(in oklab, var(--primary), var(--hall-shadow) 45%)" />
      </linearGradient>
      <path
        d="M40 2H35C27 2 27 9 20 12C12 15 6 18 2 26C6 34 12 37 20 40C27 43 27 50 35 50H40"
        fill={`url(#${id})`}
        className="stroke-gold"
        strokeWidth={2}
      />
      <path
        d="M40 5.5H36.5C30 5.5 30 12 22.5 15C15 18 10 20 6.5 26C10 32 15 34 22.5 37C30 40 30 46.5 36.5 46.5H40"
        className="stroke-gold/55"
      />
      {/* A lily with three petals, which grows out of the point. */}
      <g className="fill-gold-light">
        <path d="M11 26C16 22.5 23 22.5 31 26C23 29.5 16 29.5 11 26Z" />
        <path d="M13 24.5C16 18.5 21 16.5 28.5 16C27 20.5 21 23 13 24.5Z" />
        <path d="M13 27.5C16 33.5 21 35.5 28.5 36C27 31.5 21 29 13 27.5Z" />
      </g>
      <circle cx={2.5} cy={26} r={2.2} className="fill-gold-light" />
    </svg>
  )
}
