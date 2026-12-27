import { Link } from 'react-router'

import { ClassMedallion } from '@/components/class-medallion'
import { useMessages } from '@/i18n/use-messages'
import type { Profile } from '@/stores/profiles-store'

/** The name and class of the player, with a link to all profiles. */
export function ProfileBadge({ profile }: { profile: Profile }) {
  const t = useMessages()
  const className = t.classNames[profile.classId]

  return (
    <Link
      to="/profiles"
      aria-label={t.menu.profile(profile.name, className)}
      className="flex min-w-0 items-center gap-2.5 rounded-full border border-gold/50 bg-background/85 pr-5 outline-none transition-colors hover:border-gold hover:bg-card focus-visible:ring-3 focus-visible:ring-ring motion-reduce:transition-none"
    >
      <ClassMedallion classId={profile.classId} />
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="truncate text-sm/5 font-semibold">{profile.name}</span>
        <span className="truncate text-xs text-gold">{className}</span>
      </span>
    </Link>
  )
}
