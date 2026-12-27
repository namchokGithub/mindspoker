import { Brain, Coins, Compass, Dices, Drama, FlaskConical, type LucideIcon } from 'lucide-react'

import type { ClassId } from '@/content/classes'

export const classIcons: Record<ClassId, LucideIcon> = {
  wanderer: Compass,
  gambler: Dices,
  alchemist: FlaskConical,
  strategist: Brain,
  merchant: Coins,
  trickster: Drama,
}

/** The emblem of a profile. Show the name of the class as text too. */
export function ClassMedallion({ classId }: { classId: ClassId }) {
  const Icon = classIcons[classId]

  return (
    <span className="flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-gold bg-radial from-crimson to-felt-edge text-gold-light outline outline-gold-deep">
      <Icon aria-hidden className="size-5.5" />
    </span>
  )
}
