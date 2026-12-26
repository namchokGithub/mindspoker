import { useTabStore } from '@/stores/tab-store'

/**
 * Makes this the only tab that saves. Every tab keeps the whole game in memory, so two tabs would
 * overwrite the changes of each other. Web Locks could do the same, but not over plain HTTP, which
 * is used to test on a phone.
 */
export function claimTab() {
  const channel = new BroadcastChannel('mindspoker')
  // The only message means that a newer tab was opened.
  channel.onmessage = () => useTabStore.setState({ isReplaced: true })
  channel.postMessage('opened')
}
