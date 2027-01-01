/* Atelier Vault SW v3: Network-first for HTML/JS/CSS (zero stale-chunk black screens), cache-first for WebP images */
const CACHE_NAME = 'atelier-vault-static-v3'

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

  const isHtml = req.mode === 'navigate' || url.pathname.endsWith('.html')
  const isCode = url.pathname.endsWith('.js') || url.pathname.endsWith('.css')
  const isImage =
    url.pathname.endsWith('.webp') ||
    url.pathname.endsWith('.png') ||
    url.pathname.endsWith('.jpg')

  // HTML, JS, CSS: always fetch fresh from network so deploys apply immediately (offline fallback to cache)
  if (isHtml || isCode) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok && res.status === 200) {
            const ct = res.headers.get('content-type') || ''
            if (isHtml || !ct.includes('text/html')) {
              const copy = res.clone()
              caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {})
            }
          }
          return res
        })
        .catch(() => caches.match(req).then((hit) => hit || (isHtml ? caches.match('./index.html') : Response.error()))),
    )
    return
  }

  // Static artwork images: cache-first for fast instant browsing
  if (isImage) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached
        return fetch(req).then((res) => {
          if (res && res.ok && res.status === 200) {
            const ct = res.headers.get('content-type') || ''
            if (ct.startsWith('image/')) {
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
