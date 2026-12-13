/* 安装包只预缓存静态程序与预览图。大图和高程由用户在离线地图中按地点选择。 */
const prefix = 'alpine-vista-shell:'
const release = prefix + __REVISION__
const appFiles = __FILES__
const packs = __PACKS__
const cityCache = 'alpine-vista-area:yuxi:' + __WALK__
const resolveURL = (p) => new URL(p, self.registration.scope).href
const sources = new Map()
for (const [id, pack] of Object.entries(packs)) {
  for (const file of pack.files)
    sources.set(resolveURL(file.path), 'alpine-vista-area:' + id + ':' + pack.revision)
}
const shell = new Set(appFiles.map(resolveURL))
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(release)
      await cache.addAll([...shell].map((url) => new Request(url, { cache: 'reload' })))
      await self.skipWaiting()
    })(),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith(prefix) && name !== release) await caches.delete(name)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return
  const u = new URL(request.url)
  u.search = ''
  const url = u.href === self.registration.scope ? resolveURL('index.html') : u.href
  const path = url.slice(self.registration.scope.length)
  if (path === 'yuxi' && request.mode === 'navigate') {
    const target = new URL(request.url)
    target.pathname += '/'
    event.respondWith(Response.redirect(target.href, 308))
    return
  }
  const city =
    path.startsWith('yuxi/') || path.startsWith('regions/yuxi/') || path === 'regions/yuxi-pack.json'
  const cacheName = city ? cityCache : shell.has(url) ? release : sources.get(url)
  if (!cacheName) return
  event.respondWith(
    (async () => {
      try {
        if (request.mode === 'navigate' && url === resolveURL('index.html')) {
          try {
            const current = await fetch(request, { cache: 'no-store' })
            if (current.ok) return current
          } catch {}
        }
        const saved = await caches.match(url, { cacheName })
        if (saved) return saved
      } catch {}
      return fetch(request)
    })(),
  )
})
