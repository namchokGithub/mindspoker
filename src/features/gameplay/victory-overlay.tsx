import { motion } from 'motion/react'

import { RoyalButton } from '@/components/royal-button'
import { DialogTitle } from '@/components/ui/dialog'
import { RoundResults } from '@/features/gameplay/round-results'
import type { OverlayProps } from '@/features/gameplay/stage-overlay'
import { useMessages } from '@/i18n/use-messages'

/** The result of a won round, before the reward and the shop. */
export function VictoryOverlay({ game, questResults, onContinue }: OverlayProps) {
  const t = useMessages()

  return (
    <>
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
      >
        <DialogTitle className="text-center text-3xl leading-tight font-bold text-gold sm:text-4xl">
          {t.result.roundWon}
        </DialogTitle>
      </motion.div>
      <div className="overflow-y-auto text-center">
        <RoundResults game={game} questResults={questResults} />
      </div>
      <RoyalButton autoFocus className="mx-auto w-full max-w-64" onClick={onContinue}>
        {t.result.continue}
      </RoyalButton>
    </>
  )
}
