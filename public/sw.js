const CACHE_PREFIX = 'chronomusee-runtime-'
const CACHE_NAME = `${CACHE_PREFIX}v1`
const NETWORK_TIMEOUT_MS = 3500

self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting())
})

self.addEventListener('activate', event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

function timeout(ms) {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error('Network timeout')), ms)
  })
}

function isCacheableResponse(response) {
  const cacheControl = response.headers.get('cache-control') || ''
  return (
    response.ok &&
    response.type === 'basic' &&
    !response.headers.get('content-type')?.includes('text/event-stream') &&
    !/(?:^|,)\s*no-store(?:,|$)/i.test(cacheControl)
  )
}

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME)
  try {
    const response = await Promise.race([fetch(request), timeout(NETWORK_TIMEOUT_MS)])
    if (isCacheableResponse(response)) {
      await cache.put(request, response.clone())
    }
    return response
  } catch {
    const cached = await cache.match(request, { ignoreSearch: request.mode === 'navigate' })
    if (cached) return cached
    if (request.mode === 'navigate') {
      const home = await cache.match('/')
      if (home) return home
    }
    return new Response('ChronoMusée est indisponible hors connexion.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    })
  }
}

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin || request.headers.has('authorization')) return
  const sensitiveQuery = ['MCP_API_KEY', 'api_key', 'token', 'authorization', 'confirmation_code']
  if (sensitiveQuery.some(key => url.searchParams.has(key))) return
  if (
    url.pathname === '/api/mcp' ||
    url.pathname === '/api/ping' ||
    url.pathname === '/api/crossing/events'
  ) {
    return
  }

  if (url.pathname.startsWith('/api/')) return
  // Runtime-cache every document navigation, including /escape, after a successful online visit.
  if (request.mode === 'navigate' || ['script', 'style', 'image', 'font'].includes(request.destination)) {
    event.respondWith(networkFirst(request))
  }
})
