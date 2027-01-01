import { lazy, type ComponentType } from 'react'

/**
 * Resilient React.lazy wrapper for flaky mobile networks & post-deploy cache mismatches.
 * If a dynamic chunk fails to fetch, clears stale Service Worker caches and reloads once.
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
  chunkName: string,
) {
  return lazy(async () => {
    try {
      return await factory()
    } catch (err) {
      const flagKey = `atelier_vault_chunk_retry_${chunkName}`
      let alreadyRetried = false
      try {
        alreadyRetried = sessionStorage.getItem(flagKey) === '1'
      } catch {
        // ignore
      }

      if (!alreadyRetried) {
        try {
          sessionStorage.setItem(flagKey, '1')
          if ('caches' in window) {
            const keys = await caches.keys()
            await Promise.all(keys.map((k) => caches.delete(k)))
          }
          if ('serviceWorker' in navigator) {
            const regs = await navigator.serviceWorker.getRegistrations()
            await Promise.all(regs.map((r) => r.update()))
          }
        } catch {
          // ignore
        }
        // Small second attempt before hard reload
        try {
          return await factory()
        } catch {
          window.location.reload()
        }
      }
      throw err
    }
  })
}
