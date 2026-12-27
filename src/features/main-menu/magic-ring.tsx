import { suitPaths } from '@/components/scene/suit-paths'
import { cn } from '@/lib/utils'

/** The points of a star that joins every third of eight points on a circle. */
const star = Array.from({ length: 8 }, (_, index) => {
  const angle = ((index * 3) / 8) * Math.PI * 2
  return `${(Math.sin(angle) * 74).toFixed(2)},${(-Math.cos(angle) * 74).toFixed(2)}`
}).join(' ')

const spin = 'absolute inset-0 size-full motion-safe:animate-[spin_90s_linear_infinite]'

/** Two magic circles that turn slowly in opposite directions. */
export function MagicRing({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('pointer-events-none', className)}>
      <svg viewBox="-100 -100 200 200" fill="none" className={cn(spin, 'text-gold')}>
        <circle r={97} stroke="currentColor" strokeWidth={1.6} />
        <circle r={81} stroke="currentColor" strokeWidth={0.8} />
        {/* One mark for each card in a deck. */}
        <circle
          r={93}
          pathLength={52}
          stroke="currentColor"
          strokeWidth={4}
          strokeDasharray="0.12 0.88"
        />
        {Object.entries(suitPaths).map(([suit, path], index) => (
          <g key={suit} transform={`rotate(${index * 90})`}>
            <circle cy={-89} r={9.5} className="fill-hall-shadow" stroke="currentColor" />
            <path d={path} transform="translate(-6 -95) scale(0.5)" className="fill-gold-light" />
            <path
              d="M0-95L1.6-90.6 6-89 1.6-87.4 0-83-1.6-87.4-6-89-1.6-90.6Z"
              transform="rotate(45)"
              className="fill-arcane"
            />
          </g>
        ))}
      </svg>
      <svg
        viewBox="-100 -100 200 200"
        fill="none"
        className={cn(spin, 'text-gold [animation-direction:reverse]')}
      >
        <polygon points={star} stroke="currentColor" strokeWidth={0.9} strokeOpacity={0.7} />
        <circle r={74} className="stroke-arcane" strokeWidth={1} strokeDasharray="16 4 2 4" />
      </svg>
    </div>
  )
}
