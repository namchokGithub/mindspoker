import { Button } from '@/components/ui/button'
import { useMessages } from '@/i18n/use-messages'

/** Shown instead of every other page after the game was opened in another tab. */
export function ReplacedTabPage() {
  const t = useMessages()

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-semibold text-primary">{t.replacedTab.title}</h1>
      <p className="text-muted-foreground">{t.replacedTab.description}</p>
      {/* Reloading reads the latest save and stops the other tab. */}
      <Button autoFocus className="h-12 px-6 text-base" onClick={() => window.location.reload()}>
        {t.replacedTab.playHere}
      </Button>
    </main>
  )
}
