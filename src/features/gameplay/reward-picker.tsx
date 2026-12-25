import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { getModifier } from '@/content/modifiers'
import { getHandBase, type GameState, type Reward } from '@/engine'
import { handLabels } from '@/features/gameplay/labels'
import { cn } from '@/lib/utils'

interface RewardPickerProps {
  game: GameState
  /** Null skips the reward. */
  onChoose: (optionIndex: number | null) => void
}

function describeReward(reward: Reward, game: GameState): { name: string; description: string } {
  if (reward.type === 'modifier') return getModifier(reward.definitionId)

  const { handType } = reward
  const before = getHandBase(game, handType)
  const handLevels = { ...game.handLevels, [handType]: before.level + 1 }
  const after = getHandBase({ ...game, handLevels }, handType)
  return {
    name: `${handLabels[handType]}: level ${after.level}`,
    description: `Base score goes from ${before.chips} × ${before.multiplier} to ${after.chips} × ${after.multiplier}.`,
  }
}

/** Selecting and confirming are separate, so a rapid tap cannot take a reward by accident. */
export function RewardPicker({ game, onChoose }: RewardPickerProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => headingRef.current?.focus(), [])

  return (
    <section aria-labelledby="reward-heading" className="flex flex-col items-center gap-3">
      <h2 id="reward-heading" ref={headingRef} tabIndex={-1} className="font-semibold outline-none">
        Choose a reward
      </h2>
      <div className="grid w-full gap-2 sm:grid-cols-3">
        {game.rewardOptions.map((reward, index) => {
          const { name, description } = describeReward(reward, game)
          return (
            <button
              key={name}
              type="button"
              aria-pressed={index === selectedIndex}
              onClick={() => setSelectedIndex(index)}
              className={cn(
                'min-h-11 cursor-pointer rounded-lg border bg-card p-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring',
                index === selectedIndex && 'border-primary ring-2 ring-primary',
              )}
            >
              <span className="block text-xs text-primary">
                {reward.type === 'modifier' ? 'Modifier' : 'Hand level'}
              </span>
              <span className="block font-medium">{name}</span>
              <span className="block text-sm text-muted-foreground">{description}</span>
            </button>
          )
        })}
      </div>
      <div className="grid w-full max-w-md grid-cols-2 gap-2">
        <Button
          className="h-11"
          disabled={selectedIndex === null}
          onClick={() => onChoose(selectedIndex)}
        >
          {selectedIndex === null ? 'Select one' : 'Take reward'}
        </Button>
        <Button variant="outline" className="h-11" onClick={() => onChoose(null)}>
          Skip
        </Button>
      </div>
    </section>
  )
}
