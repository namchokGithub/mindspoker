import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { describeReward } from '@/features/gameplay/describe-reward'
import type { OverlayProps } from '@/features/gameplay/stage-overlay'
import { useFocusOnMount } from '@/features/gameplay/use-focus-on-mount'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'

/** Selecting and confirming are separate, so a rapid tap cannot take a reward by accident. */
export function RewardPicker({ game, onAction }: OverlayProps) {
  const t = useMessages()
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const headingRef = useFocusOnMount<HTMLHeadingElement>()
  // Null skips the reward.
  const choose = (optionIndex: number | null) => onAction({ type: 'chooseReward', optionIndex })

  return (
    <>
      <div className="text-center">
        <DialogTitle ref={headingRef} tabIndex={-1} className="text-lg outline-none">
          {t.reward.title}
        </DialogTitle>
        <DialogDescription className="sr-only">{t.reward.selectOne}</DialogDescription>
      </div>
      <div
        className={cn(
          '-m-1 grid auto-rows-max gap-2 overflow-y-auto p-1',
          game.rewardOptions.length === 4 ? 'sm:grid-cols-2' : 'sm:grid-cols-3',
        )}
      >
        {game.rewardOptions.map((reward, index) => {
          const { kind, name, description } = describeReward(reward, game, t)
          return (
            <button
              key={name}
              type="button"
              aria-pressed={index === selectedIndex}
              onClick={() => setSelectedIndex(index)}
              className={cn(
                'min-h-11 cursor-pointer rounded-lg panel p-3 text-left transition-colors outline-none hover:border-gold/60 hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring active:scale-[0.98] motion-reduce:transition-none',
                index === selectedIndex && 'border-gold ring-2 ring-gold',
              )}
            >
              <span className="block text-xs text-gold">{kind}</span>
              <span className="block font-medium">{name}</span>
              <span className="block text-sm text-muted-foreground">{description}</span>
            </button>
          )
        })}
      </div>
      <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-2">
        <Button
          className="h-11"
          disabled={selectedIndex === null}
          onClick={() => choose(selectedIndex)}
        >
          {selectedIndex === null ? t.reward.selectOne : t.reward.take}
        </Button>
        <Button variant="outline" className="h-11" onClick={() => choose(null)}>
          {t.reward.skip}
        </Button>
      </div>
    </>
  )
}
