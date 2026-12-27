import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

const royalButtonVariants = cva(
  'group/royal relative isolate flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-base font-semibold text-foreground outline-none transition-transform duration-150 select-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-px motion-reduce:transition-none [&_svg]:shrink-0',
  {
    variants: {
      tone: {
        primary:
          '[--plaque-from:var(--primary)] [--plaque-to:color-mix(in_oklab,var(--primary),var(--hall-shadow)_45%)]',
        secondary:
          '[--plaque-from:var(--secondary)] [--plaque-to:color-mix(in_oklab,var(--secondary),var(--hall-shadow)_60%)]',
      },
    },
    defaultVariants: { tone: 'primary' },
  },
)

type RoyalButtonProps = ComponentProps<'button'> &
  VariantProps<typeof royalButtonVariants> & { asChild?: boolean }

/** A button in a carved gold frame, for the few main actions of a page with a scene behind it. */
export function RoyalButton({
  tone = 'primary',
  asChild = false,
  className,
  children,
  ...props
}: RoyalButtonProps) {
  const Comp = asChild ? Slot.Root : 'button'

  return (
    <Comp className={cn(royalButtonVariants({ tone, className }))} {...props}>
      <Plaque isMain={tone === 'primary'} />
      <Slot.Slottable>{children}</Slot.Slottable>
    </Comp>
  )
}

const corners = [
  'top-0 left-0',
  'top-0 right-0 -scale-x-100',
  'bottom-0 left-0 -scale-y-100',
  'right-0 bottom-0 -scale-100',
]

/** The carved edges between the corners. */
const edges = [
  'inset-x-5 top-0 h-1.5 bg-[linear-gradient(to_bottom,var(--carved))]',
  'inset-x-5 bottom-0 h-1.5 bg-[linear-gradient(to_top,var(--carved))]',
  'inset-y-5 left-0 w-1.5 bg-[linear-gradient(to_right,var(--carved))]',
  'inset-y-5 right-0 w-1.5 bg-[linear-gradient(to_left,var(--carved))]',
]

function Plaque({ isMain }: { isMain: boolean }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 [--carved:var(--gold-deep)_0.5px,var(--gold-light)_1px_2.25px,var(--gold-deep)_2.5px_3.5px,transparent_3.5px_5px,color-mix(in_oklab,var(--gold)_55%,transparent)_5px]"
    >
      {isMain && (
        <span className="absolute inset-1 rounded-2xl shadow-[0_0_1.75rem_0.25rem_var(--primary)] motion-safe:animate-glow" />
      )}
      <span className="notched absolute inset-0 bg-linear-to-b from-(--plaque-from) from-45% to-(--plaque-to)" />
      {/* The main button gets darker, because its text needs the contrast. */}
      <span
        className={cn(
          'notched absolute inset-0 opacity-0 transition-opacity duration-150 group-hover/royal:opacity-12 motion-reduce:transition-none',
          isMain ? 'bg-hall-shadow' : 'bg-gold-light',
        )}
      />
      {edges.map((edge) => (
        <span key={edge} className={cn('absolute', edge)} />
      ))}
      {corners.map((corner) => (
        <svg key={corner} viewBox="0 0 20 20" fill="none" className={cn('absolute size-5', corner)}>
          <path
            d="M20 1.75H11A9.25 9.25 0 0 1 1.75 11V20"
            className="stroke-gold-deep"
            strokeWidth={3.5}
          />
          <path
            d="M20 1.6H11A9.4 9.4 0 0 1 1.6 11V20"
            className="stroke-gold-light"
            strokeWidth={1.5}
          />
          <path d="M20 5.5H13.8A9.5 9.5 0 0 1 5.5 13.8V20" className="stroke-gold/55" />
          <circle cx={3.5} cy={3.5} r={2.6} className="fill-gold stroke-gold-deep" />
        </svg>
      ))}
      {isMain &&
        ['left-0 -translate-x-1/2', 'right-0 translate-x-1/2'].map((side) => (
          <span
            key={side}
            className={cn(
              'absolute top-1/2 size-3.5 -translate-y-1/2 rotate-45 border-2 border-gold bg-linear-to-br from-gold-light to-crimson outline outline-gold-deep',
              side,
            )}
          />
        ))}
    </span>
  )
}
