import { expect, test, type Page } from '@playwright/test'
import { open, tap, type Past } from '../e2e/open.ts'

const heading = (page: Page, name: string | RegExp) => expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
/** The first two days are the days of finding the weight */
const PAST: Past[] = [[42, 'full', 40], [39, 'full', 50], [20, 'full', 55], [2, 'full', 60]]
const tab = (page: Page) => page.locator('.tabs').getByRole('button', { name: 'تقدّمي' }).click()

test('a workout of last week is corrected: its weight, a set too many, an exercise that was forgotten', async ({ page }) => {
  // Real timers, only another date
  if (process.env.CLOCK === 'real') page.clock.install = async (o) => page.addInitScript((shift) => {
    const D = Date
    globalThis.Date = class extends D { constructor(...a: []) { if (a.length) super(...a); else super(D.now() + shift) } static override now() { return D.now() + shift } } as DateConstructor
  }, Number(new Date(o!.time!)) - Date.now())
  try {
  const problems = await open(page, { past: PAST })
  await tab(page)
  await tap(page, /^الاثنين 21 ديسمبر/)
  await heading(page, 'جسم كامل')
  await tap(page, /^ليج برس/)
  await tap(page, 'أنقص الوزن')
  await expect(page.getByRole('dialog').getByText('50', { exact: true })).toBeVisible()
  await tap(page, /^اكتب الوزن/)
  await page.getByRole('textbox', { name: 'اكتب الوزن' }).fill('52.5')
  await tap(page, 'حفظ')
  await tap(page, 'احذف المجموعة 1')
  await expect(page.getByRole('dialog').getByText('المجموعة 3')).toHaveCount(0)
  await tap(page, 'تم')
  await expect(page.getByText('مجموعتان، 8 تكرارات، 52.5 كيلو')).toBeVisible()
  await page.reload()
  await expect(page.getByText('مجموعتان، 8 تكرارات، 52.5 كيلو')).toBeVisible()
  await tap(page, 'أضف تمريناً نسيته')
  await tap(page, /^كرنش/)
  await tap(page, 'أضفه')
  await expect(page.getByText('أضفنا كرنش.')).toBeVisible()
  await tap(page, 'رجوع')
  await expect(page.getByRole('heading', { name: 'زدت 10 كيلو في جهاز الصدر خلال 5 أسابيع.' })).toBeVisible()
  expect(problems).toEqual([])
  } catch (e) {
    const look = () => page.evaluate(() => { const c = (globalThis as any).__pwClock?.controller; return JSON.stringify({ hash: location.hash, state: history.state, length: history.length, now: Date.now(), perf: performance.now(), clock: c && { ticks: c._now.ticks, real: c._realTime, timer: c._currentRealTimeTimer && { callAt: c._currentRealTimeTimer.callAt, running: !!c._currentRealTimeTimer.promise }, timers: [...c._timers.values()].map((t: any) => [t.type, t.callAt, t.delay]) }, text: document.body.innerText.slice(0, 400), html: document.getElementById('root')?.innerHTML.slice(0, 200), files: performance.getEntriesByType('resource').slice(-6).map((r) => r.name.split('/').at(-1)) }) }).catch(String)
    for (let i = 0; i < 3; i++) { console.log('EVIDENCE', i, await Promise.race([new Promise((r) => setTimeout(() => r('FROZEN'), 4000)), look()])); await new Promise((r) => setTimeout(r, 1500)) }
    throw e
  }
})
