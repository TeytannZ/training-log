// Putting the website on the home screen. The browser's own question can't be answered by a test, so it is made up here.
import { expect, test, type Page } from '@playwright/test'
import { open, tap } from './open.ts'

const PHONE = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Mobile Safari/537.36'
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1'
const offer = (page: Page): Promise<void> => page.evaluate(() => {
  const e = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt: async () => { dispatchEvent(new Event('appinstalled')); return { outcome: 'accepted' } } })
  dispatchEvent(e)
})
const title = (page: Page) => page.getByRole('heading', { name: 'ثبّته على جهازك' })
const skipFilm = (page: Page): Promise<void> => page.getByRole('button', { name: /تخطَّ|هيا نبدأ/ }).click()

test('Chrome finds nothing that stops installing', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chrome can be asked')
  await page.goto('./')
  const { installabilityErrors } = await (await page.context().newCDPSession(page)).send('Page.getInstallabilityErrors')
  expect(installabilityErrors.map((x) => x.errorId).filter((x) => x !== 'in-incognito')).toEqual([])
  const { errors, url } = await (await page.context().newCDPSession(page)).send('Page.getAppManifest')
  expect(errors).toEqual([])
  expect(url).toContain('manifest.webmanifest')
})
test.describe('on an Android phone', () => {
  test.use({ userAgent: PHONE })
  test('asked once before the questions, with one button that works', async ({ page }) => {
    await open(page, { fresh: true })
    await offer(page)
    await skipFilm(page)
    await expect(title(page)).toBeVisible()
    await tap(page, 'ثبّت التطبيق')
    await expect(page.getByRole('heading', { name: 'صار على جهازك' })).toBeVisible()
    await tap(page, 'لم تظهر الأيقونة؟')
    await expect(page.getByRole('dialog')).toContainText('شاومي')
    await tap(page, 'إغلاق')
    await tap(page, 'تم')
    await expect(page.getByRole('heading', { level: 1 })).not.toHaveText(/جهازك/)
  })
  test('staying in the browser is respected: once more after the first workout, then only in the settings', async ({ page }) => {
    await open(page, { fresh: true })
    await offer(page)
    await skipFilm(page)
    await tap(page, 'أكمل في المتصفح')
    await page.reload()
    await open(page, { past: [[0, 'full', 40]] })
    for (const again of [true, false]) {
      await page.goto('./#/finish/past-0')
      await tap(page, 'تم')
      await (again ? expect(title(page)).toBeVisible() : expect(title(page)).toBeHidden())
      if (again) await tap(page, 'أكمل في المتصفح')
    }
    await page.goto('./#/account')
    await tap(page, /ثبّته على جهازك/)
    await expect(title(page)).toBeVisible()
  })
  test('the Android app is offered in the settings, with its steps and one download button', async ({ page }) => {
    await open(page)
    await page.goto('./#/account')
    await tap(page, /تطبيق أندرويد/)
    const sheet = page.getByRole('dialog', { name: 'تطبيق أندرويد' })
    await expect(sheet.getByRole('listitem')).toHaveCount(3)
    await expect(sheet.getByRole('link', { name: 'نزّل التطبيق' })).toHaveAttribute('href', 'https://github.com/TeytannZ/training-log/releases/latest/download/training-log.apk')
  })
})
test.describe('on an iPhone', () => {
  test.use({ userAgent: IPHONE })
  test('the Android app is not offered', async ({ page }) => {
    await open(page)
    await page.goto('./#/account')
    await expect(page.getByText('الألوان')).toBeVisible()
    await expect(page.getByText('تطبيق أندرويد')).toHaveCount(0)
  })
  test('three steps, because Apple allows no button', async ({ page }) => {
    await open(page, { fresh: true })
    await skipFilm(page)
    await expect(page.getByRole('listitem')).toHaveCount(3)
    await tap(page, 'أكمل في المتصفح')
    await expect(title(page)).toBeHidden()
  })
})
test('the installed app never mentions it', async ({ page }) => {
  await page.addInitScript(() => { const real = window.matchMedia; window.matchMedia = (q) => (q.includes('standalone') ? { ...real(q), matches: true } as MediaQueryList : real.call(window, q)) })
  await open(page)
  await page.goto('./#/account')
  await expect(page.getByText('الألوان')).toBeVisible()
  await expect(page.getByText('ثبّته على جهازك')).toBeHidden()
})
