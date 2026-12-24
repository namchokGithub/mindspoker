import { PageLayout } from '@/app/page-layout'
import { CardHand } from '@/components/cards/card-hand'
import { Button } from '@/components/ui/button'
import { useSelectionStore } from '@/features/gameplay/selection-store'
import { mockHand, mockRunStats } from '@/mocks/game'

export function GameplayPage() {
  const { selectedIds, toggle, clear } = useSelectionStore()

  return (
    <PageLayout title="Gameplay">
      <dl className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {mockRunStats.map(({ label, value }) => (
          <div key={label} className="rounded-lg border p-3">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-lg font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <section
        aria-label="Play area"
        className="flex min-h-32 flex-1 items-center justify-center rounded-lg border border-dashed p-4 text-sm text-muted-foreground"
      >
        Play area
      </section>

      <CardHand cards={mockHand} selectedIds={selectedIds} onSelect={toggle} />

      <div className="flex flex-wrap items-center justify-center gap-3">
        <p aria-live="polite" className="w-full text-center text-sm text-muted-foreground">
          {selectedIds.length} selected
        </p>
        <Button disabled className="h-11 px-5">
          Play hand
        </Button>
        <Button disabled variant="secondary" className="h-11 px-5">
          Discard
        </Button>
        <Button
          variant="outline"
          className="h-11 px-5"
          disabled={selectedIds.length === 0}
          onClick={clear}
        >
          Clear
        </Button>
      </div>
    </PageLayout>
  )
}
