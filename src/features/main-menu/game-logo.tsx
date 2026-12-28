import { LottiePlayer } from '@/components/lottie-player'
import { MagicRing } from '@/features/main-menu/magic-ring'
import { cn } from '@/lib/utils'

/** The mascot in a magic ring, above the name of the game. */
export function GameLogo({ isSmall = false }: { isSmall?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className={cn(
          'relative',
          isSmall ? 'size-[clamp(6rem,17dvh,10rem)]' : 'size-[clamp(8rem,27dvh,19rem)]',
        )}
      >
        <span className="absolute -inset-[8%] rounded-full bg-radial-[closest-side] from-hall-shadow/85 from-80% to-transparent" />
        <span className="absolute inset-0 rounded-full bg-radial-[closest-side] from-candle/45 via-primary/35 via-60% to-transparent motion-safe:animate-glow" />
        <MagicRing className="absolute inset-0" />
        <LottiePlayer
          animation="lottie.json"
          picture="mindspoker-512x512.webp"
          size={512}
          className="absolute inset-[13%] motion-safe:animate-float"
        />
      </div>
      <h1
        className={cn(
          'relative font-bold',
          isSmall
            ? 'text-3xl'
            : 'text-4xl/none min-[24rem]:text-[2.625rem]/none sm:text-6xl/none tall:sm:text-7xl/none',
        )}
      >
        {/* Keeps the name readable in front of the lit wall. */}
        <span
          aria-hidden
          className="absolute -inset-2 -z-10 rounded-full bg-hall-shadow/85 blur-md"
        />
        <span className="bg-linear-to-b from-gold-light from-20% to-gold to-80% bg-clip-text text-transparent">
          MindsPoker
        </span>
      </h1>
    </div>
  )
}
