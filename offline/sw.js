// The website's offline helper. The browser runs it apart from the page. offline/build.mjs puts the list of files in it.
// A version is used only when every file of it is on the phone and is exactly what was published.
const { name, files, news } = __FACTS__
const OURS = 'training-log-'
const WHOLE = 'whole'
const at = (file) => new URL(file, self.registration.scope).href
const others = async () => (await caches.keys()).filter((k) => k.startsWith(OURS) && k !== name)
/** Did the person already have a whole version of this app? The old website doesn't count */
const hadOne = async () => {
  for (const k of await others()) if (await (await caches.open(k)).match(at(WHOLE))) return true
  return false
}
const isRight = async (answer, file) => {
  const sum = await crypto.subtle.digest('SHA-256', await answer.clone().arrayBuffer())
  return Array.from(new Uint8Array(sum), (b) => b.toString(16).padStart(2, '0')).join('') === files[file]
}
const bring = async (cache, older, file) => {
  if (await cache.match(at(file))) return
  for (const k of older) {
    const had = await (await caches.open(k)).match(at(file))
    if (had && (await isRight(had, file))) { await cache.put(at(file), had); return }
  }
  const got = await fetch(at(file), { cache: 'no-cache' })
  if (!got.ok || !(await isRight(got, file))) throw new Error(`Not complete: ${file}`)
  await cache.put(at(file), got)
}
self.addEventListener('install', (event) => event.waitUntil((async () => {
  const cache = await caches.open(name)
  const older = await others()
  const left = Object.keys(files)
  // What arrived stays, so a download that is cut goes on from there next time
  const results = await Promise.allSettled(Array.from({ length: 6 }, async () => { for (let f = left.pop(); f; f = left.pop()) await bring(cache, older, f) }))
  const failed = results.find((r) => r.status === 'rejected')
  if (failed) throw failed.reason
  await cache.put(at(WHOLE), new Response(''))
  if (!(await hadOne())) await self.skipWaiting()
})()))
self.addEventListener('activate', (event) => event.waitUntil((async () => {
  const replaced = await hadOne()
  // Other websites live at the same address. Only our own old files go
  for (const k of await others()) await caches.delete(k)
  await self.clients.claim()
  if (replaced) for (const page of await self.clients.matchAll({ type: 'window' })) page.postMessage('new version')
})()))
self.addEventListener('message', (event) => {
  if (event.data === 'use') self.skipWaiting()
  if (event.data === 'news') event.ports[0].postMessage(news)
})
self.addEventListener('fetch', (event) => {
  const { method, url } = event.request
  const clean = url.replace(/[?#].*$/, '')
  if (method !== 'GET' || !clean.startsWith(self.registration.scope)) return
  const file = clean.slice(self.registration.scope.length) || 'index.html'
  if (!Object.hasOwn(files, file)) return
  event.respondWith(caches.open(name).then((c) => c.match(at(file))).then((had) => had ?? fetch(event.request)))
})
