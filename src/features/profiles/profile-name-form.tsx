import { useId, useState, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { useMessages } from '@/i18n/use-messages'
import { getNameProblem, MAX_NAME_LENGTH, type Profile } from '@/stores/profiles-store'

interface ProfileNameFormProps {
  label: string
  submitLabel: string
  initialName?: string
  autoFocus?: boolean
  /** Profiles whose names cannot be used. */
  others: Profile[]
  onSubmit: (name: string) => void
  /** Shown next to the submit button. */
  children?: ReactNode
}

export function ProfileNameForm({
  label,
  submitLabel,
  initialName = '',
  autoFocus,
  others,
  onSubmit,
  children,
}: ProfileNameFormProps) {
  const t = useMessages()
  const id = useId()
  const [name, setName] = useState(initialName)
  const problem = getNameProblem(name, others)
  // An empty field is not a mistake yet, so it shows the rule instead.
  const isWrong = problem === 'tooLong' || problem === 'taken'

  return (
    <form
      className="flex w-full flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        if (problem) return
        onSubmit(name)
        setName('')
      }}
    >
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <input
        id={id}
        value={name}
        autoFocus={autoFocus}
        autoComplete="off"
        // Only stops very long text. The visible length is checked separately.
        maxLength={100}
        aria-invalid={isWrong}
        aria-describedby={`${id}-hint`}
        onChange={(event) => setName(event.target.value)}
        className="h-11 w-full rounded-lg border border-input bg-card px-3 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring aria-invalid:border-primary"
      />
      <p
        id={`${id}-hint`}
        aria-live="polite"
        className={isWrong ? 'text-sm font-medium text-primary' : 'text-sm text-muted-foreground'}
      >
        {problem === 'taken' ? t.profiles.nameTaken : t.profiles.nameRule(MAX_NAME_LENGTH)}
      </p>
      <div className="flex gap-2">
        <Button type="submit" className="h-11 flex-1" disabled={problem !== null}>
          {submitLabel}
        </Button>
        {children}
      </div>
    </form>
  )
}
