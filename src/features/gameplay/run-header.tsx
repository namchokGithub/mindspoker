import { ArrowLeft, BookOpen, History, Layers, type LucideIcon } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { Link } from 'react-router'

import { CompendiumDialog, CompendiumScroll } from '@/components/compendium/compendium-dialog'
import { HandGuide } from '@/components/compendium/hand-guide'
import { Button } from '@/components/ui/button'
import type { GameState } from '@/engine'
import { DeckView } from '@/features/gameplay/deck-view'
import { RunHistory } from '@/features/gameplay/run-history'
import { SoundButton } from '@/features/gameplay/sound-button'
import { useMessages } from '@/i18n/use-messages'
import { useGameStore } from '@/stores/game-store'

interface RunHeaderProps {
  game: GameState
  /** The history leaves out the latest play until its score is known. */
  isScoring?: boolean
  /** False when the way back to the menu is somewhere else. */
  hasMenuLink?: boolean
  /**
   * Next to the button that leaves the page. Missing in a narrow column, which only has room for
   * four buttons, so the sound button is somewhere else then.
   */
  children?: ReactNode
}

/** The way back to the menu, and read-only details of the run. */
export function RunHeader({
  game,
  isScoring = false,
  hasMenuLink = true,
  children,
}: RunHeaderProps) {
  const t = useMessages()
  const actions = useGameStore((state) => state.actions)

  return (
    <div
      className={
        children ? 'flex items-center gap-1 wide:gap-2' : 'grid grid-cols-2 gap-(--stage-gap)'
      }
    >
      {hasMenuLink && (
        <Button asChild variant="ghost" className="h-11 min-w-11 px-0">
          <Link to="/" aria-label={t.backToMenu}>
            <ArrowLeft aria-hidden />
          </Link>
        </Button>
      )}
      {children && <div className="mr-auto min-w-0">{children}</div>}
      <CompendiumDialog
        trigger={
          <InfoButton icon={Layers} label={t.deck.button}>
            <span className="text-xs leading-none tabular-nums wide:text-sm">
              <span className="sr-only">{t.game.cardsDrawn} </span>
              {game.deck.length - game.drawPile.length}/{game.deck.length}
            </span>
          </InfoButton>
        }
        icon={Layers}
        title={t.deck.title}
        description={t.deck.description}
        size="deck"
      >
        <DeckView game={game} />
      </CompendiumDialog>
      <CompendiumDialog
        trigger={<InfoButton icon={BookOpen} label={t.guide.button} />}
        icon={BookOpen}
        title={t.guide.title}
        description={t.guide.description}
        size="guide"
      >
        <CompendiumScroll label={t.guide.title}>
          <HandGuide game={game} />
        </CompendiumScroll>
      </CompendiumDialog>
      <CompendiumDialog
        trigger={<InfoButton icon={History} label={t.history.button} />}
        icon={History}
        title={t.history.title}
        description={t.history.description}
        size="history"
      >
        <RunHistory game={game} actions={isScoring ? actions.slice(0, -1) : actions} />
      </CompendiumDialog>
      {children && <SoundButton />}
    </div>
  )
}

interface InfoButtonProps extends ComponentProps<typeof Button> {
  icon: LucideIcon
  label: string
}

/** Shows its label only when there is room. */
function InfoButton({ icon: Icon, label, children, ...props }: InfoButtonProps) {
  return (
    <Button
      variant="outline"
      className="h-11 min-w-11 flex-col gap-0.5 px-1 wide:flex-row wide:gap-1.5 wide:px-3"
      {...props}
    >
      <Icon aria-hidden />
      <span className="sr-only wide:not-sr-only">{label}</span>
      {children}
    </Button>
  )
}
