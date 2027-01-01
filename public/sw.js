/* Resilient offline-first cache for Atelier Vault v2 (guards against stale chunk black screens) */
const CACHE_NAME = 'atelier-vault-static-v2'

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
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))),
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

  // Navigation / HTML: always network-first so new GitHub Pages deploys apply immediately
  if (req.mode === 'navigate' || url.pathname.endsWith('.html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok && res.status === 200) {
            const copy = res.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {})
          }
          return res
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html'))),
    )
    return
  }

  // Verify MIME type before caching JS/CSS/WebP so a 404/HTML fallback never poisons the cache
  const isScript = url.pathname.endsWith('.js')
  const isStyle = url.pathname.endsWith('.css')
  const isImage = url.pathname.endsWith('.webp') || url.pathname.endsWith('.png') || url.pathname.endsWith('.jpg')

  if (isScript || isStyle || isImage) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached
        return fetch(req).then((res) => {
          if (res && res.ok && res.status === 200) {
            const ct = res.headers.get('content-type') || ''
            const looksValid =
              (isScript && !ct.includes('text/html')) ||
              (isStyle && !ct.includes('text/html')) ||
              (isImage && ct.startsWith('image/'))
            if (looksValid) {
              const copy = res.clone()
              caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {})
            }
          }
          return res
        })
      }),
    )
  }
})
