import { useEffect, useRef } from 'react'

/** For a heading that takes the focus when its overlay appears. Buttons can use `autoFocus`. */
export function useFocusOnMount<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => ref.current?.focus(), [])
  return ref
}
