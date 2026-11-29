const CACHE_PREFIX = 'starcrest-app-'
const CACHE_NAME = '__STARCREST_CACHE_NAME__'
const RUNTIME_CACHE_NAME = '__STARCREST_RUNTIME_CACHE_NAME__'
const PRECACHE_URLS = [/* __STARCREST_PRECACHE_URLS__ */ './', './manifest.webmanifest', './favicon.svg']
const PRECACHE_SET = new Set(PRECACHE_URLS.map((url) => new URL(url, self.location.href).href))
const MAX_RUNTIME_ENTRIES = 48
const IMMUTABLE_ASSET = /\/assets\/.*-[A-Za-z0-9_-]{8,}\.(?:css|js|mjs|woff2?)$/

async function trimRuntimeCache(cache) {
  const keys = await cache.keys()
  const excess = keys.length - MAX_RUNTIME_ENTRIES
  if (excess <= 0) return
  await Promise.all(keys.slice(0, excess).map((request) => cache.delete(request)))
}

async function cacheRuntimeRequest(request) {
  const response = await fetch(request)
  if (response.ok) {
    const cache = await caches.open(RUNTIME_CACHE_NAME)
    await cache.put(request, response.clone())
    await trimRuntimeCache(cache)
  }
  return response
}

async function networkFirstNavigation(event) {
  const cache = await caches.open(CACHE_NAME)
  try {
    const response = await fetch(event.request)
    if (response.ok) await cache.put(self.registration.scope, response.clone())
    return response
  } catch {
    const cached = await cache.match(self.registration.scope)
    if (cached) return cached
    return Response.error()
  }
}

async function cacheFirst(request) {
  const shellCache = await caches.match(request)
  if (shellCache) return shellCache

  const response = await fetch(request)
  if (response.ok) {
    const cache = await caches.open(RUNTIME_CACHE_NAME)
    await cache.put(request, response.clone())
    await trimRuntimeCache(cache)
  }
  return response
}

async function staleWhileRevalidate(event) {
  const cache = await caches.open(RUNTIME_CACHE_NAME)
  const cached = await cache.match(event.request)
  const update = cacheRuntimeRequest(event.request)

  if (cached) {
    event.waitUntil(update.catch(() => undefined))
    return cached
  }
  return update
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX)
            && key !== CACHE_NAME
            && key !== RUNTIME_CACHE_NAME)
          .map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstNavigation(event))
    return
  }

  if (IMMUTABLE_ASSET.test(url.pathname) || PRECACHE_SET.has(url.href)) {
    event.respondWith(cacheFirst(request))
    return
  }

  if (request.destination === 'image' || request.destination === 'style' || request.destination === 'script') {
    event.respondWith(staleWhileRevalidate(event))
  }
})
