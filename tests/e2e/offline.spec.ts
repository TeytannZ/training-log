// Opening without internet, and new versions. SPEC, "Updates": an update may ask for a moment, but it may never take the app away.
import { expect, test as plain, type Page } from '@playwright/test'
import { onlyAfterACrash, TRIES } from './engine.ts'
import { open, tap, toWorkout } from './open.ts'
import { site, type Site } from './site.ts'

const test = plain.extend<{ host: Site; engine: void }>({
  engine: [async ({ browserName: _ }, give, info) => onlyAfterACrash(give, info), { auto: true }],
  host: async ({ browserName: _ }, give) => { const s = await site(); await give(s); await s.close() },
  baseURL: async ({ host }, give) => give(host.url),
  serviceWorkers: 'allow',
})
test.describe.configure({ retries: TRIES })
const MINUTE = 60_000
/** All files are fetched and checked first, which takes a slow machine more than the usual 5 seconds */
const SLOW = { timeout: 15_000 }
/** Our helper has everything and answers for the page */
const kept = (page: Page): Promise<void> => expect.poll(() => page.evaluate(async () => navigator.serviceWorker.controller !== null && (await caches.keys()).some((k) => k.startsWith('training-log-app-'))), SLOW).toBe(true)
const waiting = (page: Page): Promise<void> => expect.poll(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.waiting != null), SLOW).toBe(true)
/** Every look for a new version is over. They wait in one line, so this one comes last. Safari's engine for Linux can crash when the page
 * is reloaded, or the version changes, in the middle of a look. It then forgets every helper and kept file (seen in the log of the computer) */
const quiet = (page: Page): Promise<void> => page.evaluate(async () => { await (await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })).update().catch(() => {}) })
/** The person comes back to an app that stayed open */
const comeBack = async (page: Page, after: number): Promise<void> => {
  await page.clock.fastForward(after)
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
}
const news = (page: Page) => page.getByRole('dialog', { name: 'التحديث جاهز' })

test('after one visit the app opens and works without internet', async ({ page, host }) => {
  await host.publish('1')
  await open(page)
  await kept(page)
  host.down = true
  await page.reload()
  await expect(page).toHaveTitle('version 1')
  await toWorkout(page)
  await page.goto(`${host.url}#/learn`)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})
test('the old website gives way to this app, and stays away without internet', async ({ page, host }) => {
  await host.publish('old')
  await page.goto(host.url)
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
  await page.reload()
  await page.evaluate(() => caches.open('another-app'))
  await host.publish('1')
  await page.reload()
  await expect(page).toHaveTitle('version 1')
  await kept(page)
  await expect.poll(() => page.evaluate(() => caches.keys())).not.toContain('training-log-v2')
  // Other websites of the owner live at the same address. Their things are not ours to delete
  expect(await page.evaluate(() => caches.keys())).toContain('another-app')
  host.down = true
  await page.reload()
  await expect(page).toHaveTitle('version 1')
})
test('a new version is used by itself the next time, with no question', async ({ page, host, context }) => {
  await host.publish('1')
  await open(page)
  await kept(page)
  await host.publish('2')
  // The app looks by itself when the internet returns. A reload would race: on a slow machine the version is whole before the page
  // has started, and is then used at once, as it should be
  await page.evaluate(() => dispatchEvent(new Event('online')))
  await waiting(page)
  await expect(page).toHaveTitle('version 1')
  await comeBack(page, MINUTE)
  await expect(news(page)).toBeHidden()
  await page.close()
  host.down = true
  const next = await context.newPage()
  await next.goto(host.url)
  await expect(next).toHaveTitle('version 2')
})
test('someone who keeps the app open is asked, and "later" is respected', async ({ page, host }) => {
  await host.publish('1')
  await open(page)
  await kept(page)
  await host.publish('2')
  await comeBack(page, 61 * MINUTE)
  await waiting(page)
  await comeBack(page, MINUTE)
  await expect(news(page)).toContainText('خبر 2')
  // Everything is on the phone, so losing the internet now changes nothing
  host.down = true
  await tap(page, 'لاحقاً')
  await comeBack(page, 61 * MINUTE)
  await expect(news(page)).toBeHidden()
  await expect(page).toHaveTitle('version 1')
  await comeBack(page, 24 * 60 * MINUTE)
  await tap(page, 'شغّل النسخة الجديدة')
  await expect(page).toHaveTitle('version 2')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  expect(await page.evaluate(async () => (await caches.keys()).length)).toBe(1)
})
test('never during a workout', async ({ page, host }) => {
  await host.publish('1')
  await open(page)
  await kept(page)
  await toWorkout(page)
  await host.publish('2')
  await comeBack(page, 61 * MINUTE)
  await waiting(page)
  await comeBack(page, MINUTE)
  await expect(news(page)).toBeHidden()
  await page.goBack()
  await page.goto(`${host.url}#/today`)
  await comeBack(page, MINUTE)
  await expect(page.getByRole('button', { name: /أكمل/ })).toBeVisible()
  await expect(news(page)).toBeHidden()
})
test('a download that is cut changes nothing, and goes on later from where it stopped', async ({ page, host }) => {
  await host.publish('1')
  await open(page)
  await kept(page)
  host.cut = /index\.html/
  await host.publish('2')
  await comeBack(page, 61 * MINUTE)
  await expect.poll(() => host.asked.filter((x) => x === 'index.html').length).toBeGreaterThan(1)
  await comeBack(page, 61 * MINUTE)
  await expect(news(page)).toBeHidden()
  await quiet(page)
  await page.reload()
  await expect(page).toHaveTitle('version 1')
  await quiet(page)
  host.cut = null
  host.asked = []
  await page.evaluate(() => dispatchEvent(new Event('online')))
  await waiting(page)
  // Only what changed was fetched again
  expect(host.asked.filter((x) => x.startsWith('assets/'))).toEqual([])
  await comeBack(page, 11 * MINUTE)
  await expect(news(page)).toBeVisible()
})
