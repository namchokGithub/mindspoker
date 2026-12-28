import { useDeferredValue, useEffect, useMemo, useState } from 'react'

import { soundEngine } from '@/audio/sound-engine'
import type { SoundPreset } from '@/audio/sound-types'
import { cn } from '@/lib/utils'

const COLUMNS = 400
const HEIGHT = 100

function useIsEngineReady() {
  const [isReady, setIsReady] = useState(false)
  useEffect(() => {
    let isMounted = true
    void soundEngine.ready.then(() => isMounted && setIsReady(true))
    return () => {
      isMounted = false
    }
  }, [])
  return isReady
}

/** The highest and lowest sample of each column, as one closed shape. */
function draw(samples: Float32Array) {
  let peak = 0
  const top: string[] = []
  const bottom: string[] = []
  for (let column = 0; column < COLUMNS; column++) {
    const start = Math.floor((column / COLUMNS) * samples.length)
    const end = Math.max(start + 1, Math.floor(((column + 1) / COLUMNS) * samples.length))
    let high = -Infinity
    let low = Infinity
    for (let index = start; index < end; index++) {
      high = Math.max(high, samples[index] ?? 0)
      low = Math.min(low, samples[index] ?? 0)
    }
    peak = Math.max(peak, high, -low)
    top.push(`${column},${high}`)
    bottom.unshift(`${column},${low}`)
  }
  return { peak, points: [...top, ...bottom].join(' ') }
}

/** The shape of a whole sound. It fills the height, and the peak tells how loud it is. */
export function Waveform({ preset }: { preset: SoundPreset }) {
  const isReady = useIsEngineReady()
  // Drawing must not hold up a slider.
  const shown = useDeferredValue(preset)
  const wave = useMemo(() => {
    const rendered = isReady ? soundEngine.getSamples(shown) : null
    if (!rendered) return null
    return { ...draw(rendered.samples), duration: rendered.samples.length / rendered.rate }
  }, [isReady, shown])

  const isLoud = wave !== null && wave.peak > 1

  return (
    <figure className="overflow-hidden rounded-lg border border-border bg-background/70">
      <div className="relative h-24 sm:h-28">
        {wave ? (
          <svg
            aria-hidden
            viewBox={`0 -${HEIGHT / 2} ${COLUMNS} ${HEIGHT}`}
            preserveAspectRatio="none"
            className="size-full py-2 text-gold"
          >
            <line x2={COLUMNS} stroke="currentColor" strokeWidth={0.4} opacity={0.4} />
            <g transform={`scale(1 ${-HEIGHT / 2 / Math.max(wave.peak, 0.001)})`}>
              <polygon
                points={wave.points}
                fill="currentColor"
                stroke="currentColor"
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </svg>
        ) : (
          <p className="flex h-full items-center justify-center px-4 text-center text-sm text-muted-foreground">
            แตะหน้านี้หนึ่งครั้งเพื่อเปิดระบบเสียง
          </p>
        )}
      </div>
      <figcaption
        data-testid="wave-info"
        className="flex gap-4 border-t border-border px-3 py-1.5 text-sm text-muted-foreground tabular-nums"
      >
        <span>ยาว {wave ? wave.duration.toFixed(2) : '–'} s</span>
        <span className={cn(isLoud && 'font-medium text-destructive')}>
          ดังสุด {wave ? wave.peak.toFixed(2) : '–'}
          {isLoud && ' ดังเกิน 1 ตัวจำกัดเสียงจะกดลง'}
        </span>
      </figcaption>
    </figure>
  )
}
