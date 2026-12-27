import type { ReactNode, RefObject } from 'react'

import { useMessages } from '@/i18n/use-messages'

/** Must match the `wide` variant in `src/index.css`. */
export const WIDE = '(min-width: 64rem) and (min-height: 560px)'

/** Must match the `phone-landscape` variant in `src/index.css`. */
export const PHONE_LANDSCAPE = '(orientation: landscape) and (max-height: 559px)'

const zones = ['header', 'hud', 'status', 'table', 'hint', 'modifiers', 'hand', 'actions'] as const

interface GameStageProps extends Record<(typeof zones)[number], ReactNode> {
  stageRef: RefObject<HTMLElement | null>
}

/**
 * Puts every part of the game in a fixed place. The sizes are in `.game-stage` in `src/index.css`.
 * All zones stay mounted in every state, and overlays go above them.
 */
export function GameStage({ stageRef, ...props }: GameStageProps) {
  const t = useMessages()

  return (
    <main ref={stageRef} className="game-stage">
      <h1 className="sr-only">{t.game.title}</h1>
      {/* The same light as behind the logo, around the table and behind all zones. */}
      <div
        aria-hidden
        className="@container-size -z-10 -mx-(--stage-pad-x) grid grid-cols-[100%] grid-rows-[100%] place-items-center racetrack:mx-0"
        style={{ gridArea: 'table' }}
      >
        <div className="table-top table-glow motion-safe:animate-glow" />
      </div>
      {zones.map((zone) => (
        <div key={zone} data-zone={zone} className="min-h-0 min-w-0" style={{ gridArea: zone }}>
          {props[zone]}
        </div>
      ))}
    </main>
  )
}
