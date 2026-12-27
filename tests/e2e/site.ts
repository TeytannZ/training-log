// A made-up web host on this computer: the built app under /training-log/ as on GitHub, whose version, connection and files a test can change.
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { extname, join } from 'node:path'
import { writeHelper } from '../../offline/build.mjs'

const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' }
/** What the website looked like before this app: a page, and a helper that asks the internet first and keeps what it got */
const OLD = {
  'index.html': `<title>old</title><h1>old app</h1><script>navigator.serviceWorker.register('./sw.js')</script>`,
  'sw.js': `self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',()=>self.clients.claim());
self.addEventListener('fetch',(e)=>{e.respondWith(fetch(e.request).then((r)=>{const c=r.clone();caches.open('training-log-v2').then((k)=>k.put(e.request,c));return r}).catch(()=>caches.match(e.request)))})`,
}
export interface Site {
  url: string
  /** The files asked for since the last time this was emptied */
  asked: string[]
  /** 'old' is the old app */
  publish: (version: 'old' | '1' | '2') => Promise<void>
  /** No internet */
  down: boolean
  /** These files break on the way */
  cut: RegExp | null
  close: () => Promise<void>
}
export const site = async (): Promise<Site> => {
  const root = await mkdtemp(join(tmpdir(), 'site-'))
  let now = ''
  const make = async (version: string): Promise<void> => {
    const dir = join(root, version)
    await cp('dist-alone', dir, { recursive: true })
    const page = await readFile(join(dir, 'index.html'), 'utf8')
    await writeFile(join(dir, 'index.html'), page.replace(/<title>.*<\/title>/, `<title>version ${version}</title>`))
    await writeHelper(dir, { ar: `خبر ${version}` })
  }
  await Promise.all(['1', '2'].map(make))
  const me: Site = { url: '', asked: [], down: false, cut: null, publish: async (v) => { now = v }, close: async () => { server.closeAllConnections(); server.close(); await rm(root, { recursive: true }) } }
  const server = createServer(async (ask, answer) => {
    const path = new URL(ask.url!, 'http://x').pathname.replace('/training-log/', '') || 'index.html'
    if (me.down) { ask.socket.destroy(); return }
    me.asked.push(path)
    const body = now === 'old' ? OLD[path as keyof typeof OLD] : await readFile(join(root, now, path)).catch(() => undefined)
    if (body === undefined) { answer.writeHead(404).end(); return }
    // GitHub lets browsers keep every file for ten minutes
    answer.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'text/plain', 'cache-control': 'max-age=600' })
    if (me.cut?.test(path)) { answer.write(body.slice(0, 10)); setTimeout(() => ask.socket.destroy(), 20); return }
    answer.end(body)
  })
  await new Promise<void>((ok) => { server.listen(0, '127.0.0.1', ok) })
  me.url = `http://localhost:${(server.address() as AddressInfo).port}/training-log/`
  return me
}
