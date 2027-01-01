import { expect, test, type Page } from '@playwright/test'
import { NOW, open, tap } from './open.ts'

const heading = (page: Page, name: string) => expect(page.getByRole('heading', { level: 1, name, exact: true })).toBeVisible()
const start = async (page: Page): Promise<void> => { await tap(page, 'ابدأ التمرين'); await tap(page, 'تخطَّ الإحماء'); await tap(page, 'تخطَّ المشي') }
const allSets = async (page: Page): Promise<void> => {
  for (const n of [1, 2, 3]) { await tap(page, `أنهيت المجموعة ${n}`); if (n < 3) await tap(page, `ابدأ المجموعة ${n + 1}`) }
}

test('at home without equipment: an honest sentence, and no day that only pulls', async ({ page }) => {
  const problems = await open(page, { fresh: true })
  await tap(page, 'تخطَّ')
  await tap(page, 'نعم، أكثر من سنة')
  await tap(page, 'مرتاح، وأقدر أن أتمرّن')
  await tap(page, '5 ممكن')
  await tap(page, 'التالي')
  await tap(page, 'في البيت، بدون معدات')
  await tap(page, 'لا، ليس عندي')
  await heading(page, 'علوي وسفلي، 4 أيام')
  await expect(page.getByText('بدون معدات، يصعب تمرين الظهر ومقدمة الذراع.')).toBeVisible()
  await tap(page, 'اعرض جداول أخرى')
  await expect(page.getByRole('button', { name: /^دفع وسحب/ })).toHaveCount(0)
  await page.keyboard.press('Escape')
  await tap(page, 'ابدأ بهذا الجدول')
  await expect(page.getByText('أول تمرين لك')).toBeVisible()
  expect(problems).toEqual([])
})
test('a workout without weights: no weight to choose, and the count of a lunge is for each leg', async ({ page }) => {
  const problems = await open(page, { template: 'upperLower', place: 'none', past: [[1, 'upper']] })
  await start(page)
  await heading(page, 'سكوات بدون وزن')
  await expect(page.getByRole('button', { name: 'زد الوزن' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'الجهاز غير متاح؟' })).toHaveCount(0)
  await allSets(page)
  await tap(page, 'التالي: لانجز في مكانك')
  await heading(page, 'لانجز في مكانك')
  await expect(page.getByText('لكل ساق')).toBeVisible()
  expect(problems).toEqual([])
})
test('a plank is counted by the phone, and the seconds that were held are kept', async ({ page }) => {
  const problems = await open(page, { template: 'upperLower', place: 'none', past: [[1, 'upper']], only: ['plank'] })
  await start(page)
  await heading(page, 'بلانك')
  await expect(page.locator('.aim')).toContainText('20')
  // The clock stands still, so a slow machine can't add time of its own
  await page.clock.pauseAt(new Date(NOW.getTime() + 10 * 60_000))
  await tap(page, 'ابدأ العد')
  await page.clock.fastForward(12_000)
  await expect(page.getByRole('timer')).toHaveText('0:12')
  // 25.8 seconds: what is kept is what the screen said
  await page.clock.fastForward(13_800)
  await expect(page.getByRole('timer')).toHaveText('0:25')
  await tap(page, 'أنهيت المجموعة 1')
  await page.clock.resume()
  await expect(page.locator('.after-set strong')).toHaveText('25')
  expect(problems).toEqual([])
})
test.describe('a page that cannot start says why instead of staying empty', () => {
  const words = { old: 'لم يعمل التطبيق في هذا المتصفح', cut: 'لم يكتمل تحميل التطبيق' }
  test('an old browser', async ({ page }) => {
    await page.route(/assets\/index-.*\.js$/, (r) => r.fulfill({ contentType: 'text/javascript', body: 'const a = @;' }))
    await page.goto('./')
    await expect(page.getByText(words.old)).toBeVisible()
    await expect(page.getByText('could not start in this browser')).toBeVisible()
  })
  test('the internet stopped halfway', async ({ page }) => {
    await page.route(/assets\/index-.*\.js$/, (r) => r.abort())
    await page.goto('./')
    await expect(page.getByText(words.cut)).toBeVisible()
  })
})
