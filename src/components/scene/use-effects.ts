import { useEffect, useRef } from 'react'

interface Effects {
  destroy(): void
}

/**
 * Runs moving effects in an element while the component is mounted. `load` imports their code on
 * demand, so the page does not wait for Pixi, and must stay the same function between renders. When
 * the effects cannot start, the page goes on without them.
 */
export function useEffects<T extends Effects>(
  load: () => Promise<(container: HTMLElement) => Promise<T>>,
) {
  const containerRef = useRef<HTMLDivElement>(null)
  const effectsRef = useRef<T>(null)

  useEffect(() => {
    const container = containerRef.current!
    let isActive = true

    load()
      .then(async (create) => {
        if (!isActive) return
        const effects = await create(container)
        // The page may have closed while the effects were starting.
        if (isActive) effectsRef.current = effects
        else effects.destroy()
      })
      .catch((error) => console.warn('Could not start the effects', error))

    return () => {
      isActive = false
      effectsRef.current?.destroy()
      effectsRef.current = null
    }
  }, [load])

  return { containerRef, effectsRef }
}
