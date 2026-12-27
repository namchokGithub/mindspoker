import { Club, Crown, Diamond, Heart, Spade } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router'

import { RoyalButton } from '@/components/royal-button'
import { Button } from '@/components/ui/button'
import { DialogTitle } from '@/components/ui/dialog'
import { applyAction } from '@/engine'
import { RoundResults } from '@/features/gameplay/round-results'
import type { OverlayProps } from '@/features/gameplay/stage-overlay'
import { useMessages } from '@/i18n/use-messages'

/** The end of a full run, which can go on in Endless. */
export function RunWonOverlay({ game, questResults, onAction, onNewRun, onReplay }: OverlayProps) {
  const t = useMessages()
  const canContinue = applyAction(game, { type: 'continueRun' }).ok

  return (
    <>
      <div className="flex flex-col items-center gap-3 text-center phone-landscape:gap-1">
        <motion.div
          aria-hidden
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 14 }}
          className="flex items-center gap-3 text-gold [&>svg]:size-6 [&>svg]:fill-current phone-landscape:[&>svg]:size-4"
        >
          <Spade />
          <Heart />
          <Crown className="size-20! phone-landscape:size-10!" strokeWidth={1.25} />
          <Club />
          <Diamond />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: 'easeOut' }}
        >
          <DialogTitle className="text-4xl leading-tight font-bold text-gold sm:text-6xl phone-landscape:text-3xl">
            {t.result.runWon}
          </DialogTitle>
        </motion.div>
      </div>
      <div className="overflow-y-auto text-center">
        <RoundResults game={game} questResults={questResults} />
      </div>
      <div className="mx-auto flex w-full max-w-md flex-col gap-2 px-4 sm:max-w-2xl">
        <RoyalButton
          autoFocus
          className="mx-auto w-full max-w-md"
          onClick={canContinue ? () => onAction({ type: 'continueRun' }) : onNewRun}
        >
          {canContinue ? t.game.continueInEndless : t.game.newRun}
        </RoyalButton>
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center phone-landscape:flex-row phone-landscape:justify-center">
          {canContinue && (
            <Button
              variant="outline"
              className="h-11 sm:px-6 phone-landscape:px-4"
              onClick={onNewRun}
            >
              {t.game.newRun}
            </Button>
          )}
          <ReplayAndMenu onReplay={onReplay} />
        </div>
      </div>
    </>
  )
}

export function RunLostOverlay({ game, questResults, onNewRun, onReplay }: OverlayProps) {
  const t = useMessages()

  return (
    <>
      <DialogTitle className="text-center text-3xl leading-tight font-bold sm:text-4xl">
        {t.result.runLost}
      </DialogTitle>
      <div className="overflow-y-auto text-center">
        <RoundResults game={game} questResults={questResults} />
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:justify-center phone-landscape:flex-row phone-landscape:justify-center">
        <Button autoFocus className="h-11 sm:px-6 phone-landscape:px-4" onClick={onNewRun}>
          {t.game.newRun}
        </Button>
        <ReplayAndMenu onReplay={onReplay} />
      </div>
    </>
  )
}

function ReplayAndMenu({ onReplay }: Pick<OverlayProps, 'onReplay'>) {
  const t = useMessages()

  return (
    <>
      <Button variant="outline" className="h-11 sm:px-6 phone-landscape:px-4" onClick={onReplay}>
        {t.game.replaySeed}
      </Button>
      <Button asChild variant="ghost" className="h-11 sm:px-6 phone-landscape:px-4">
        <Link to="/">{t.menu.label}</Link>
      </Button>
    </>
  )
}
