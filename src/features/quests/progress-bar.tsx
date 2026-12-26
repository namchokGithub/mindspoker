interface ProgressBarProps {
  progress: number
  goal: number
}

/** Decorative, so always show the numbers as text too. */
export function ProgressBar({ progress, goal }: ProgressBarProps) {
  return (
    <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-background">
      <div
        className="h-full origin-left bg-primary"
        style={{ transform: `scaleX(${progress / goal})` }}
      />
    </div>
  )
}
