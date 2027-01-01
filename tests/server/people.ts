// Made-up people with made-up phones. Each phone is a browser of its own, so nothing is shared but the server.
import { expect, type Browser, type BrowserContext, type Page } from '@playwright/test'

const DOCS = 'http://127.0.0.1:8080/v1/projects/demo-training-log/databases/(default)/documents'
/** The test server lets this name do everything, like the owner on Google's website */
const AS_GOOGLE = { authorization: 'Bearer owner', 'content-type': 'application/json' }
interface Value { stringValue?: string; integerValue?: string }
interface Doc { name: string; fields: Record<string, Value> }

export interface Who { id: string; name: string }
let made = 0
export const someone = (name: string): Who => ({ id: `p${process.pid}x${Date.now()}x${made++}`, name: `${name} ${process.pid % 1000}${made}` })

export interface Handset { page: Page; phone: BrowserContext; problems: string[] }
export const phoneOf = async (browser: Browser, who: Who): Promise<Handset> => {
  const phone = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await phone.newPage()
  const problems: string[] = []
  page.on('pageerror', (e) => problems.push(e.message))
  await page.addInitScript((x) => localStorage.setItem('test-person', x), JSON.stringify(who))
  return { page, phone, problems }
}
export const tap = (page: Page, name: string | RegExp): Promise<void> => page.getByRole('button', { name, exact: true }).last().click()
/** From the film to the tap on "sign in" */
export const signIn = async (page: Page): Promise<void> => {
  await page.goto('/')
  await tap(page, 'هيا نبدأ')
  await tap(page, 'ادخل بحساب Google')
}
const all = async (path: string): Promise<Doc[]> => ((await (await fetch(`${DOCS}/${path}?pageSize=300`, { headers: AS_GOOGLE })).json()) as { documents?: Doc[] }).documents ?? []
const idOf = (d: Doc): string => d.name.split('/').at(-1)!
export const memberOf = async (who: Who): Promise<{ uid: string; status: string } | null> => {
  const d = (await all('members')).find((x) => x.fields.email?.stringValue === `${who.id}@example.com`)
  return d ? { uid: idOf(d), status: d.fields.status!.stringValue! } : null
}
/** What stands on the server, by the name of the record */
export const recordsOf = async (uid: string): Promise<Record<string, { changed: number; data: Record<string, unknown> }>> =>
  Object.fromEntries((await all(`users/${uid}/records`)).map((d) => [idOf(d), { changed: Number(d.fields.changed!.integerValue), data: JSON.parse(d.fields.data!.stringValue!) as Record<string, unknown> }]))
/** What the owner does by hand on Google's website */
export const setStatus = async (who: Who, status: string): Promise<string> => {
  await expect.poll(() => memberOf(who)).not.toBeNull()
  const { uid } = (await memberOf(who))!
  const r = await fetch(`${DOCS}/members/${uid}?updateMask.fieldPaths=status`, { method: 'PATCH', headers: AS_GOOGLE, body: JSON.stringify({ fields: { status: { stringValue: status } } }) })
  expect(r.ok).toBe(true)
  return uid
}
/** Lets someone in by hand, and waits until their app noticed. It may notice before we tap */
export const letIn = async (page: Page, who: Who, status = 'approved'): Promise<string> => {
  const uid = await setStatus(who, status)
  await expect(async () => {
    if (await page.getByRole('heading', { name: 'وصل طلبك' }).isVisible()) await page.getByRole('button', { name: 'هل وافق؟' }).click({ timeout: 1000 })
    await expect(page.getByText('هل تمرّنت من قبل؟')).toBeVisible({ timeout: 2000 })
  }).toPass({ timeout: 20_000 })
  return uid
}
/** The shortest way through the first questions */
export const questions = async (page: Page): Promise<void> => {
  for (const x of ['لا، هذه أول مرة', 'التالي', 'في النادي', 'لا، ليس عندي']) await tap(page, x)
  await page.locator('.foot .go').click()
  await expect(page.locator('.tabs')).toBeVisible()
}
/** A person who is approved, has a schedule, and whose phone and server are the same */
export const settled = async (browser: Browser, name: string): Promise<Handset & { who: Who; uid: string }> => {
  const who = someone(name)
  const x = await phoneOf(browser, who)
  await signIn(x.page)
  const uid = await letIn(x.page, who)
  await questions(x.page)
  await expect.poll(async () => Object.keys(await recordsOf(uid)).length, { timeout: 20_000 }).toBe(2)
  return { ...x, who, uid }
}
/** Writes a finished workout into the phone, as if it was trained yesterday */
export const trained = (page: Page, id: string, count: number, changed = Date.now()): Promise<void> => page.evaluate(async (x) => {
  const db = await new Promise<IDBDatabase>((ok, no) => { const r = indexedDB.open('training-log'); r.addEventListener('success', () => ok(r.result)); r.addEventListener('error', () => no(r.error)) })
  const t = db.transaction(['workouts'], 'readwrite')
  const at = Date.now() - 86_400_000
  t.objectStore('workouts').put({ id: x.id, day: new Date(at).toISOString().slice(0, 10), key: 'full', at: 0, rest: null, started: at, ended: at, changed: x.changed, items: [{ exercise: 'legPress', sets: 1, warmups: [], warmupsDone: 0, weight: 40_000, goal: { weight: 40_000, count: x.count, why: 'same' }, log: [{ weight: 40_000, count: x.count, at }] }] })
  await new Promise((ok) => { t.addEventListener('complete', ok) })
  db.close()
  // The app only notices its own writing, so it is told
  dispatchEvent(new Event('online'))
}, { id, count, changed })
export const toMe = async (page: Page): Promise<void> => { await page.goto('/#/me'); await expect(page.getByRole('status').first()).toBeVisible() }
/** How many things of anybody are still on this phone */
export const leftOn = (page: Page): Promise<number> => page.evaluate(async () => {
  const db = await new Promise<IDBDatabase>((ok) => { const r = indexedDB.open('training-log'); r.addEventListener('success', () => ok(r.result)) })
  const names = [...db.objectStoreNames]
  const t = db.transaction(names)
  const counts = await Promise.all(names.map((n) => new Promise<number>((ok) => { const r = t.objectStore(n).count(); r.addEventListener('success', () => ok(r.result)) })))
  db.close()
  return counts.reduce((x, y) => x + y, 0)
})
