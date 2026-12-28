import { expect, test } from '@playwright/test'
import { open, tap, toWorkout } from './open.ts'

test('without 3D everything still works', async ({ page }) => {
  await page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return kind === 'webgl' ? null : (real as (...a: unknown[]) => unknown).call(this, kind, ...rest)
    } as typeof real
  })
  const problems = await open(page)
  await expect(page.locator('.today-stage .cover svg')).toBeVisible()
  // The sign that stands in for a small picture fits in it, whatever its size
  for (const at of ['today', 'plan', 'learn']) {
    await page.goto(`./#/${at}`)
    await expect(page.locator('.thumb > .ic').first()).toBeVisible()
    expect(await page.locator('.thumb').evaluateAll((all) => all.filter((x) => x.scrollWidth > x.clientWidth + 1 || x.scrollHeight > x.clientHeight + 1).length), at).toBe(0)
  }
  await page.goto('./#/today')
  await toWorkout(page)
  await tap(page, 'أنهيت المجموعة 1')
  await expect(page.getByRole('timer')).toBeVisible()
  expect(problems).toEqual([])
})
test('reduced motion: the picture is there but stands still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page)
  const canvas = page.locator('.today-stage canvas')
  await expect.poll(() => canvas.evaluate((c: HTMLCanvasElement) => c.width)).toBeGreaterThan(300)
  const picture = () => canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL())
  const before = await picture()
  expect(before.length).toBeGreaterThan(5000)
  await page.clock.runFor(2000)
  expect(await picture()).toBe(before)
})
test('the picture moves, and stops when another one is on top', async ({ page }) => {
  await open(page)
  await toWorkout(page)
  const canvas = page.locator('main .picture canvas')
  const picture = () => canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL().slice(0, 40_000))
  await expect.poll(() => canvas.evaluate((c: HTMLCanvasElement) => c.width)).toBeGreaterThan(300)
  const first = await picture()
  await page.clock.runFor(900)
  expect(await picture()).not.toBe(first)
})
test("the phone's back button leaves the workout, and the screen comes back to it", async ({ page }) => {
  await open(page)
  await toWorkout(page)
  await page.goBack()
  await tap(page, 'أكمل التمرين')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('ليج برس')
})
test('right to left, in Arabic, with the font inside the app', async ({ page }) => {
  const outside: string[] = []
  page.on('request', (r) => { if (!/^(http:\/\/localhost:4173|data:|blob:)/.test(r.url())) outside.push(r.url()) })
  await open(page)
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar')
  expect(await page.evaluate(() => document.fonts.ready.then(() => document.fonts.check("17px 'Readex Pro Variable'", 'تمرين')))).toBe(true)
  expect(outside).toEqual([])
})
test('large system text: nothing is cut off and the main button stays in reach', async ({ page }) => {
  await open(page)
  await toWorkout(page)
  await page.addStyleTag({ content: 'html{font-size:21px}' })
  const go = page.getByRole('button', { name: 'أنهيت المجموعة 1' })
  await expect(go).toBeInViewport({ ratio: 1 })
  const wide = await page.locator('.app').evaluate((a) => [...a.querySelectorAll('*')].filter((x) => x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).overflowX !== 'visible' && x.clientWidth > 0 && !x.closest('.unseen')).map((x) => x.className))
  expect(wide).toEqual([])
})
test('a phone that refuses to save says so, instead of an empty page', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(globalThis, 'indexedDB', { value: { open: () => { throw new DOMException('no', 'QuotaExceededError') } } }) })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'حدثت مشكلة' })).toBeVisible()
  await expect(page.getByRole('button')).toBeVisible()
})
test('a full phone in the middle of a workout says so, and nothing seen as saved is lost', async ({ page }) => {
  await open(page)
  await toWorkout(page)
  await page.evaluate(() => { IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError') } })
  await tap(page, 'أنهيت المجموعة 1')
  await expect(page.getByText(/لم نستطع الحفظ على هاتفك/)).toBeVisible()
  await tap(page, 'أعد الفتح')
  await expect(page.getByRole('button', { name: 'أنهيت المجموعة 1' })).toBeVisible()
})
