import { expect, test, type Page } from '@playwright/test'
import { open, tap, type Past } from '../e2e/open.ts'

const heading = (page: Page, name: string | RegExp) => expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
/** The first two days are the days of finding the weight */
const PAST: Past[] = [[42, 'full', 40], [39, 'full', 50], [20, 'full', 55], [2, 'full', 60]]
const tab = (page: Page) => page.locator('.tabs').getByRole('button', { name: 'تقدّمي' }).click()

test('a workout of last week is corrected: its weight, a set too many, an exercise that was forgotten', async ({ page }) => {
  page.clock.install = async (o) => page.addInitScript(({ shift, flat }) => {
    const D = Date
    globalThis.Date = class extends D { constructor(...a: []) { if (a.length) super(...a); else super(D.now() + shift) } static override now() { return D.now() + shift } } as DateConstructor
    const w = globalThis as any
    w.gaps = []; w.tasks = []; w.gl = 0
    let last = performance.now()
    const f = (): void => { const n = performance.now(); if (n - last > 250) w.gaps.push([Math.round(last), Math.round(n - last)]); last = n; w.last = n; requestAnimationFrame(f) }
    requestAnimationFrame(f)
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.duration > 200) w.tasks.push([Math.round(e.startTime), Math.round(e.duration)]) }).observe({ type: 'longtask', buffered: true })
    if (flat) { const g = HTMLCanvasElement.prototype.getContext as any; HTMLCanvasElement.prototype.getContext = function (this: any, k: string, ...a: any[]) { return k.startsWith('webgl') ? null : g.call(this, k, ...a) } as any }
  }, { shift: Number(new Date(o!.time!)) - Date.now(), flat: process.env.FLAT === '1' })
  const mark = (s: string) => page.evaluate((x) => { const w = globalThis as any; return `${x}@${Math.round(performance.now())} lastFrame ${Math.round(performance.now() - w.last)}ms ago, gaps ${JSON.stringify(w.gaps)} tasks ${JSON.stringify(w.tasks)} text ${document.body.innerText.length}` }, s).then((x) => console.log('MARK', x), (e) => console.log('MARK', s, String(e).slice(0, 80)))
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
  await mark('list')
  await tap(page, 'أضفه')
  await expect(page.getByText('أضفنا كرنش.')).toBeVisible()
  await mark('added')
  await tap(page, 'رجوع')
  await expect(page.getByRole('heading', { name: 'زدت 10 كيلو في جهاز الصدر خلال 5 أسابيع.' })).toBeVisible()
  expect(problems).toEqual([])
    await mark('good')
  } catch (e) {
    await mark('BAD')
    await new Promise((r) => setTimeout(r, 1500))
    await mark('BAD later')
    throw e
  }
})
