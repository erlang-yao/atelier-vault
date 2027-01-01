/* Light offline-first cache for Atelier Vault (repeat opens instant on mobile) */
const CACHE_NAME = 'atelier-vault-static-v1'

self.addEventListener('install', (event) => {
  self.skipWaiting()
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(['./', './index.html']).catch(() => {})),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return

  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  // Skip video files & range requests so mobile Safari streaming never breaks
  if (req.headers.has('range') || url.pathname.endsWith('.mp4')) return

  // Navigation / HTML: network-first so new GitHub Pages deploys apply immediately
  if (req.mode === 'navigate' || url.pathname.endsWith('.html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {})
          }
          return res
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html'))),
    )
    return
  }

  // Hashed JS/CSS assets & static WebP images: cache-first for instant repeat loads
  const isCacheableStatic =
    url.pathname.includes('/assets/') ||
    url.pathname.includes('/collections/') ||
    url.pathname.endsWith('.webp') ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.css')

  if (isCacheableStatic) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached
        return fetch(req).then((res) => {
          if (res && res.ok && res.status === 200) {
            const copy = res.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {})
          }
          return res
        })
      }),
    )
  }
})
