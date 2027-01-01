// The settings and the colours. Every look is opened on the screens that use the most colours. Pictures of all of them: SHOTS=folder
import { expect, test } from '@playwright/test'
import { COLOURS } from '../../src/platform/colour-names.ts'
import { open, tap, type Past } from './open.ts'
import { arrived, barriers } from './reach.ts'

const PAST: Past[] = [[1, 'lower', 40, 10], [2, 'upper', 22.5, 9], [5, 'lower', 37.5, 12], [6, 'upper', 20, 12]]
const shots = process.env.SHOTS
test('the settings show a few groups, and everything is one tap deeper', async ({ page }) => {
  const problems = await open(page)
  await tap(page, 'الإعدادات')
  expect(await page.locator('main .row').count()).toBeLessThanOrEqual(6)
  // The signs once had the pale colour of the dark stage, and could hardly be seen in light colours
  const same = await page.locator('.sign > .ic').evaluateAll((all) => all.every((x) => { const paint = document.createElement('i'); paint.style.color = 'var(--accent)'; x.parentElement!.append(paint); const ok = getComputedStyle(x).color === getComputedStyle(paint).color; paint.remove(); return ok }))
  expect(same).toBe(true)
  for (const [name, inside, size] of [[/^تمرينك/, /^أجهزة ناديك/, 2], [/^الألوان/, 'فحم', 9], [/^اللغة/, /^وحدة الوزن/, 4]] as const) {
    await tap(page, name)
    await expect(page.getByRole('button', { name: inside, exact: true })).toBeVisible()
    expect(await page.locator('main button:not([role=switch])').count()).toBe(size)
    await tap(page, 'رجوع')
    await expect(page.getByRole('button', { name: /^نسخة احتياطية/ })).toBeVisible()
  }
  expect(problems).toEqual([])
})
test('a tap changes the colours of the whole app at once, and they stay', async ({ page }) => {
  await open(page)
  await expect(page.locator('html')).toHaveAttribute('data-colours', 'coal')
  await page.goto('./#/account/look')
  const chosen = (): Promise<string> => page.locator('html').evaluate((x) => ['--accent', '--go', '--bg'].map((c) => getComputedStyle(x).getPropertyValue(c)).join())
  const seen = new Set<string>()
  for (const name of ['صنوبر', 'نعناع', 'فحم', 'توت', 'بنفسج', 'قهوة']) {
    await tap(page, name)
    await expect(page.getByRole('button', { name })).toHaveAttribute('aria-pressed', 'true')
    for (const look of ['فاتح', 'داكن']) { await tap(page, look); await expect(page.locator('html')).toHaveAttribute('data-theme', look === 'فاتح' ? 'light' : 'dark'); seen.add(await chosen()) }
  }
  expect(seen.size).toBe(12)
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-colours', 'coffee')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  expect(await page.locator('meta[name=theme-color]').getAttribute('content')).toBe('#442c22')
  // Back to what the phone says, also when it changes its mind
  await tap(page, 'مثل الهاتف')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})
for (const colours of COLOURS) test(`everything can be read in ${colours}`, async ({ page }) => {
  await page.addInitScript((x) => localStorage.setItem('colours', x), colours)
  const problems = await open(page, { template: 'upperLower', past: PAST })
  await expect(page.locator('html')).toHaveAttribute('data-colours', colours)
  for (const s of ['today', 'progress', 'learn', 'account', 'account/look', 'exercise/benchPress', 'lesson/benchPress', 'question/creat']) {
    await page.goto(`./#/${s}`)
    await expect(page.locator('main').first()).toBeVisible()
    await page.clock.runFor(600)
    await arrived(page)
    expect.soft(await barriers(page), s).toEqual([])
    if (shots) { await page.waitForTimeout(700); await page.screenshot({ path: `${shots}/${colours}-${test.info().project.name}-${s.replaceAll('/', '_')}.png` }) }
  }
  expect(problems).toEqual([])
})
