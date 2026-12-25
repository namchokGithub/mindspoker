import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { getModifier } from '@/content/modifiers'
import type { ModifierInstance } from '@/engine'
import { useMessages } from '@/i18n/use-messages'
import { cn } from '@/lib/utils'

interface ModifierBarProps {
  modifiers: ModifierInstance[]
  canReorder: boolean
  onReorder: (modifierIds: string[]) => void
}

export function ModifierBar({ modifiers, canReorder, onReorder }: ModifierBarProps) {
  const t = useMessages()
  const [openId, setOpenId] = useState<string | null>(null)
  if (modifiers.length === 0) return null

  const openIndex = modifiers.findIndex(({ id }) => id === openId)
  const open = modifiers[openIndex]
  const openModifier = open && getModifier(open.definitionId).id
  const [count] = open ? Object.values(open.counters) : []

  const move = (offset: -1 | 1) => {
    const ids = modifiers.map(({ id }) => id)
    const [moved] = ids.splice(openIndex, 1)
    ids.splice(openIndex + offset, 0, moved)
    onReorder(ids)
  }

  return (
    <section aria-label={t.modifierBar.label} className="flex flex-col gap-2">
      <ul className="grid grid-cols-5 gap-1 sm:gap-2">
        {modifiers.map(({ id, definitionId }) => (
          <li key={id}>
            <button
              type="button"
              aria-expanded={id === openId}
              aria-controls="modifier-details"
              onClick={() => setOpenId(id === openId ? null : id)}
              className={cn(
                'min-h-11 w-full cursor-pointer rounded-lg border bg-card px-0.5 py-1 text-xs leading-tight font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring sm:text-sm',
                id === openId && 'border-primary ring-1 ring-primary',
              )}
            >
              {t.modifierNames[getModifier(definitionId).id]}
            </button>
          </li>
        ))}
      </ul>

      <div id="modifier-details">
        {openModifier && (
          <div className="flex items-center gap-2 rounded-lg border p-2">
            <p className="flex-1 text-sm">
              {t.modifierDescriptions[openModifier]}
              {count !== undefined && ` ${t.modifierBar.count(count)}`}
            </p>
            <Button
              variant="outline"
              size="icon"
              className="size-11"
              aria-label={t.modifierBar.moveLeft(t.modifierNames[openModifier])}
              disabled={!canReorder || openIndex === 0}
              onClick={() => move(-1)}
            >
              <ArrowLeft />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="size-11"
              aria-label={t.modifierBar.moveRight(t.modifierNames[openModifier])}
              disabled={!canReorder || openIndex === modifiers.length - 1}
              onClick={() => move(1)}
            >
              <ArrowRight />
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}
