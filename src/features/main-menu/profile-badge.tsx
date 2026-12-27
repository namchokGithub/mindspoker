import { Link } from 'react-router'

import { classIcons } from '@/features/main-menu/class-picker'
import { useMessages } from '@/i18n/use-messages'
import type { Profile } from '@/stores/profiles-store'

/** The name and class of the player, with a link to all profiles. */
export function ProfileBadge({ profile }: { profile: Profile }) {
  const t = useMessages()
  const ClassIcon = classIcons[profile.classId]
  const className = t.classNames[profile.classId]

  return (
    <Link
      to="/profiles"
      aria-label={t.menu.profile(profile.name, className)}
      className="flex min-w-0 items-center gap-2.5 rounded-full border border-gold/50 bg-background/85 pr-5 outline-none transition-colors hover:border-gold hover:bg-card focus-visible:ring-3 focus-visible:ring-ring motion-reduce:transition-none"
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-gold bg-radial from-crimson to-felt-edge text-gold-light outline outline-gold-deep">
        <ClassIcon aria-hidden className="size-5.5" />
      </span>
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="truncate text-sm/5 font-semibold">{profile.name}</span>
        <span className="truncate text-xs text-gold">{className}</span>
      </span>
    </Link>
  )
}
