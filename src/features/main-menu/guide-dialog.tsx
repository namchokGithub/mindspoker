import { BookOpen } from 'lucide-react'
import type { ReactNode } from 'react'

import { CardDefs } from '@/components/cards/card-defs'
import { CompendiumDialog, CompendiumScroll } from '@/components/compendium/compendium-dialog'
import { HandGuide } from '@/components/compendium/hand-guide'
import { createClassConfig } from '@/content/classes'
import { tutorialSteps } from '@/content/tutorial'
import type { GameState } from '@/engine'
import { useMessages } from '@/i18n/use-messages'

const config = createClassConfig('easy', 'wanderer')

/** A run before anything has changed its rules. */
const baseGame = {
  config,
  modifiers: [],
  handLevels: Object.fromEntries(
    Object.keys(config.handLevelGains).map((handType) => [handType, 1]),
  ) as GameState['handLevels'],
}

/** How to play, and all poker hands, without a run. */
export function GuideDialog({ trigger }: { trigger: ReactNode }) {
  const t = useMessages()

  return (
    <CompendiumDialog
      trigger={trigger}
      icon={BookOpen}
      title={t.guide.button}
      description={t.tutorial.guideDescription}
      size="guide"
    >
      <CardDefs />
      <CompendiumScroll label={t.guide.button} className="flex flex-col gap-5">
        <section className="flex flex-col gap-2">
          <h3 className="font-heading text-base font-semibold text-gold">{t.tutorial.title}</h3>
          <ol className="grid gap-1.5 md:gap-2">
            {tutorialSteps.map(({ id }, index) => (
              <li key={id} className="flex gap-3 rounded-lg panel px-3 py-2">
                <span
                  aria-hidden
                  className="flex size-7 shrink-0 items-center justify-center rounded-full border border-gold/60 font-score font-bold text-gold"
                >
                  {index + 1}
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <h4 className="font-sans leading-7 font-semibold">
                    {t.tutorial.steps[id].title}
                  </h4>
                  <p className="leading-snug text-muted-foreground">
                    {t.tutorial.steps[id].text(config)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section className="flex flex-col gap-2">
          <h3 className="font-heading text-base font-semibold text-gold">{t.guide.title}</h3>
          <p className="leading-snug text-muted-foreground">{t.guide.description}</p>
          <HandGuide game={baseGame} />
        </section>
      </CompendiumScroll>
    </CompendiumDialog>
  )
}
