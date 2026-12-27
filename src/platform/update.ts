// New versions. This only knows when one is whole, and starts it when asked. The website's are downloaded by offline/sw.js, the Android app's by Updates.java.
import { phone, type Phone, type UpdateState } from './phone'

/** news: what is new, in each language. byItself: used at the next opening without a question.
 * bytes: only when it is not downloaded yet, because the person hasn't been on Wi-Fi for days */
export interface Update { news: Record<string, string>; byItself: boolean; bytes?: number; use: () => void }
let ready: Update | null = null
const watchers = new Set<() => void>()
export const watchUpdate = (tell: () => void): (() => void) => { watchers.add(tell); return () => { watchers.delete(tell) } }
export const updateNow = (): Update | null => ready
const say = (u: Update | null): void => { ready = u; for (const w of watchers) w() }

const HOUR = 3_600_000
const newsOf = (worker: ServiceWorker): Promise<Record<string, string>> => new Promise((ok) => {
  const { port1, port2 } = new MessageChannel()
  port1.addEventListener('message', (e: MessageEvent<Record<string, string>>) => ok(e.data))
  port1.start()
  setTimeout(() => ok({}), 2000)
  worker.postMessage('news', [port2])
})
const followPhone = (p: Phone): void => {
  const hear = ({ state, bytes = 0, news = {} }: UpdateState): void => {
    if (state === 'none') say(null)
    else if (state === 'ready') say({ news, byItself: false, use: () => { p.installUpdate().catch(() => {}) } })
    else say({ news, byItself: false, bytes, use: () => { say(null); look(true) } })
  }
  let last = 0
  const look = (anyNetwork: boolean): void => { last = Date.now(); p.lookForUpdate({ anyNetwork }).then(hear).catch(() => {}) }
  p.addListener('update', hear).catch(() => {})
  look(false)
  addEventListener('online', () => look(false))
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - last >= HOUR) look(false) })
}
export const lookForUpdates = (): void => {
  if (phone) { followPhone(phone); return }
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  const helpers = navigator.serviceWorker
  // The new version took over, perhaps from another tab. This page's own files are gone, so it starts again
  helpers.addEventListener('message', (e) => { if (e.data === 'new version') location.reload() })
  let last = 0
  const check = (r: ServiceWorkerRegistration): void => {
    const worker = r.waiting
    // Without an older helper of ours at work there is nothing to ask: it takes over by itself
    if (worker && helpers.controller) void newsOf(worker).then((news) => say({ news, byItself: true, use: () => worker.postMessage('use', []) }))
  }
  let followed = false
  const follow = (r: ServiceWorkerRegistration): void => {
    if (followed) return
    followed = true
    const wait = (): void => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed') check(r) }) }
    // It was already whole when the app opened, so it is used now. Nothing has been touched yet
    if (r.waiting && helpers.controller) r.waiting.postMessage('use', [])
    wait()
    r.addEventListener('updatefound', wait)
  }
  // No internet, or a private window: nothing is said, and it is tried again later
  const look = (): void => {
    last = Date.now()
    helpers.register('./sw.js', { updateViaCache: 'none' }).then((r) => { follow(r); return r.update() }).catch(() => {})
  }
  look()
  addEventListener('online', look)
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - last >= HOUR) look() })
}
