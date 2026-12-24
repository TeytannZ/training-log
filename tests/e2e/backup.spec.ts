import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { open, tap } from './open.ts'

const save = async (page: Page, button: string | RegExp) => {
  const [file] = await Promise.all([page.waitForEvent('download'), tap(page, button)])
  return { name: file.suggestedFilename(), text: readFileSync(await file.path(), 'utf8') }
}
const give = async (page: Page, text: string) => page.locator('input[type=file]').setInputFiles({ name: 'copy.txt', mimeType: 'text/plain', buffer: Buffer.from(text) })

test('a copy is saved, and brings everything back on another phone', async ({ page, browser }) => {
  const problems = await open(page, { past: [[9, 'full', 50], [2, 'full', 60]] })
  await tap(page, 'الإعدادات')
  await expect(page.getByText('لم تحفظ نسخة بعد')).toBeVisible()
  await tap(page, /^نسخة احتياطية/)
  const { name, text } = await save(page, 'احفظ نسخة')
  expect(name).toBe('training-log-2026-12-23.txt')
  await expect(page.getByText('آخر نسخة: اليوم')).toBeVisible()
  expect(problems).toEqual([])

  const other = await browser.newPage()
  const more = await open(other, { fresh: true })
  await tap(other, 'تخطَّ')
  await tap(other, 'عندي نسخة احتياطية')
  await give(other, text)
  await expect(other.getByText('فيها تمرينان ليسا على هذا الهاتف.')).toBeVisible()
  await tap(other, 'أضف ما فيها')
  await expect(other.getByText('أرجعنا تمارينك')).toBeVisible()
  await tap(other, 'تم')
  await expect(other.getByRole('button', { name: 'ابدأ التمرين' })).toBeVisible()
  await expect(other.getByText(/آخر مرة: جسم كامل/)).toBeVisible()
  expect(more).toEqual([])
  await other.close()
})
test('a wrong file says what is wrong and changes nothing', async ({ page }) => {
  await open(page, { past: [[2, 'full', 60]] })
  await page.goto('/#/restore')
  await give(page, 'hello')
  await expect(page.getByText('هذا الملف ليس نسخة من هذا التطبيق.')).toBeVisible()
  await give(page, '{"app":"training-log","format":1,"made":5')
  await expect(page.getByText('الملف ناقص أو تغيّر ما فيه.')).toBeVisible()
  await give(page, '{"app":"training-log","format":9}')
  await expect(page.getByText('هذه النسخة من إصدار أحدث.')).toBeVisible()
  await page.goto('/#/today')
  await expect(page.getByText(/آخر مرة: جسم كامل/)).toBeVisible()
})
test('the same copy twice adds nothing', async ({ page }) => {
  await open(page, { past: [[2, 'full', 60]] })
  await page.goto('/#/backup')
  const { text } = await save(page, 'احفظ نسخة')
  await tap(page, /^استرجع نسخة/)
  await give(page, text)
  await expect(page.getByText('كل ما في هذه النسخة موجود على هاتفك.')).toBeVisible()
})
test('a table for Excel', async ({ page }) => {
  await open(page, { past: [[2, 'full', 60]] })
  await page.goto('/#/backup')
  const { name, text } = await save(page, /^جدول لبرنامج إكسل/)
  expect(name).toBe('training-log-2026-12-23.csv')
  expect(text).toContain('2026-12-21,جسم كامل,ليج برس,1,60,8,')
})
