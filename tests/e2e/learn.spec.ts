// The Learn tab: a question looks like a question, waits for an answer, and nothing repeats before all were asked.
import { expect, test, type Page } from '@playwright/test'
import { ROUNDS } from '../../src/content/learn.ts'
import { open, tap } from './open'

const toLearn = async (page: Page): Promise<string[]> => {
  const problems = await open(page)
  await tap(page, 'تعلّم')
  await expect(page.getByRole('heading', { level: 1, name: 'تعلّم' })).toBeVisible()
  return problems
}
const answered = async (page: Page, ids: readonly string[], how: string): Promise<void> => {
  await page.evaluate(async ([list, answer]) => {
    const db = await new Promise<IDBDatabase>((ok) => { const r = indexedDB.open('training-log'); r.addEventListener('success', () => ok(r.result)) })
    const store = db.transaction('settings', 'readwrite').objectStore('settings')
    await new Promise<void>((ok) => {
      const r = store.get('me')
      r.addEventListener('success', () => store.put({ ...r.result, answers: Object.fromEntries(list.map((id) => [id, answer])) }).addEventListener('success', () => ok()))
    })
    db.close()
  }, [ids, how] as const)
  await page.reload()
}
const fits = (page: Page): Promise<boolean> => page.evaluate(() => [...document.querySelectorAll('main, .app')].every((x) => x.scrollWidth <= x.clientWidth))

test('one whole round: choose, change your mind, see why, and three things to remember', async ({ page }) => {
  const problems = await toLearn(page)
  await tap(page, 'ابدأ الجولة 1')
  await expect(page.getByText('السؤال 1 من 3')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'ما الذي يكبّر العضلة أكثر؟' })).toBeVisible()
  await expect(page.getByText('دورك. اختر جواباً:')).toBeVisible()
  await expect(page.getByRole('button', { name: 'اختر جواباً أولاً' })).toBeDisabled()
  await page.getByRole('radio', { name: 'التمرين', exact: true }).click()
  await page.getByRole('radio', { name: 'زيادة البروتين' }).click()
  await expect(page.getByRole('radio', { name: 'التمرين', exact: true })).not.toBeChecked()
  await expect(page.getByText('جوابك')).toHaveCount(0)
  await tap(page, 'هذا جوابي')
  await expect(page.getByText('جوابك ليس صحيحاً')).toBeVisible()
  await expect(page.getByText('اخترت: زيادة البروتين')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'التمرين، وبفرق كبير' })).toBeVisible()
  await tap(page, 'كيف نعرف؟')
  await expect(page.getByRole('dialog').getByText('نحن متأكدون من هذا إلى حد كبير')).toBeVisible()
  await expect(page.getByRole('dialog').getByRole('link').first()).toHaveAttribute('href', /^https/)
  await page.keyboard.press('Escape')
  await tap(page, 'السؤال التالي')
  await page.getByRole('radio', { name: 'لا يعني شيئاً' }).click()
  await tap(page, 'هذا جوابي')
  await expect(page.getByText('جوابك صحيح')).toBeVisible()
  await tap(page, 'السؤال التالي')
  await tap(page, 'لا أعرف')
  await expect(page.getByText('هذا هو الجواب')).toBeVisible()
  await expect(page.getByText('جوابك ليس')).toHaveCount(0)
  // A danger is on the page itself
  await expect(page.getByText('الشدّ الطويل قبل الأوزان يضعفك قليلاً.')).toBeVisible()
  await tap(page, 'شاهد الملخّص')
  await expect(page.getByRole('heading', { name: 'أنهيت الجولة 1 من 7' })).toBeVisible()
  await expect(page.locator('.remember li')).toHaveCount(3)
  await tap(page, 'الجولة 2: 3 أسئلة جديدة')
  await expect(page.getByRole('heading', { name: 'لم تأكل جيداً اليوم. ماذا يحدث لعضلاتك؟' })).toBeVisible()
  expect(problems).toEqual([])
})
test('leaving in the middle keeps the answers, and only the rest is asked', async ({ page }) => {
  await toLearn(page)
  await tap(page, 'ابدأ الجولة 1')
  await tap(page, 'لا أعرف')
  await tap(page, 'رجوع')
  await expect(page.getByText('سؤالان جديدان')).toBeVisible()
  await page.reload()
  await tap(page, 'ابدأ الجولة 1')
  await expect(page.getByText('السؤال 1 من 2')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'تمرّنت أمس ولا تحس بأي ألم. ماذا يعني هذا؟' })).toBeVisible()
})
test('a topic lists its questions, and one opens alone', async ({ page }) => {
  await toLearn(page)
  await tap(page, /الراحة/)
  await expect(page.locator('.row')).toHaveCount(3)
  await tap(page, /توقفت 3 أسابيع/)
  await tap(page, 'لا أعرف')
  await tap(page, 'فهمت')
  await expect(page.getByRole('img', { name: 'أجبت عنه' })).toHaveCount(1)
  await page.goBack()
  await expect(page.getByText('أجبت 1 من 3')).toBeVisible()
})
test('after the last round the missed ones come back. When none is left, everything can be asked again', async ({ page }) => {
  await toLearn(page)
  await answered(page, ROUNDS.flat(), 'unsure')
  await expect(page.getByRole('heading', { name: 'أنهيت كل الجولات' })).toBeVisible()
  await tap(page, 'راجع هذه الأسئلة')
  await expect(page.getByText('السؤال 1 من 3')).toBeVisible()
  await page.goto('/#/learn')
  await answered(page, ROUNDS.flat(), 'right')
  await expect(page.getByRole('button', { name: 'أعد الأسئلة' })).toBeVisible()
})
test('every question and answer fits, without scrolling sideways or losing the button', async ({ page }) => {
  test.setTimeout(120_000)
  const problems = await toLearn(page)
  for (const id of ROUNDS.flat()) {
    await page.goto(`/#/question/${id}`)
    await expect(page.locator('.answers')).toBeVisible()
    expect(await fits(page), id).toBe(true)
    await tap(page, 'لا أعرف')
    await expect(page.locator('.figure')).toBeVisible()
    expect(await fits(page), id).toBe(true)
    await expect(page.getByRole('button', { name: 'فهمت' })).toBeInViewport()
  }
  expect(problems).toEqual([])
})
