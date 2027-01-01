// English, pounds and the digits ٠١٢٣, in the whole app. Every screen is opened and every visible word is read.
import { expect, test, type Page } from '@playwright/test'
import { ROUNDS } from '../../src/content/learn.ts'
import { open, tap, type Past } from './open.ts'
import { everyExerciseFits, FOUR } from './fits.ts'
import { lastCall, onPhone } from './phone.ts'
import { ARABIC, arrived, barriers, read } from './reach.ts'

const PAST: Past[] = [[1, 'lower', 40, 10], [2, 'upper', 22.5, 9], [5, 'lower', 37.5, 12], [6, 'upper', 20, 12], [40, 'upper', 17.5, 8], [400, 'lower', 15]]
const SCREENS = [
  'today', 'plan', 'learn', 'progress', 'progress/legPress', 'bests', 'sets', 'past', 'record/past-0', 'record/past-5', 'backup', 'restore', 'account', 'account/training', 'account/look', 'account/language', 'gym', 'install', 'setup/1', 'edit', 'edit/upper', 'library',
  'exercise/benchPress', 'exercise/splitSquat', 'lesson/benchPress', 'lesson/inclineBench', 'own', 'share', 'get/x', 'topic/food', 'topic/muscles', 'round', 'question/creat', 'question/pow', 'question/study', 'kept',
]
const shots = process.env.SHOTS
let n = 0
const look = async (page: Page, name: string, lang: string, bad: RegExp): Promise<void> => {
  await expect(page.locator('main, .message, dialog').first()).toBeVisible()
  if (shots) await page.screenshot({ path: `${shots}/${test.info().project.name}-${lang}-${String(n++).padStart(2, '0')}-${name.replaceAll('/', '_')}.png` })
  const words = await read(page, lang)
  expect(words.length, name).toBeGreaterThan(0)
  expect.soft(words.filter((w) => bad.test(w)), name).toEqual([])
  await arrived(page)
  const wide = await page.evaluate(() => [...document.querySelectorAll('.app *, dialog *')].filter((x) => x.scrollWidth > x.clientWidth + 1 && x.clientWidth > 0 && getComputedStyle(x).overflowX !== 'visible' && !x.closest('.unseen') && x.tagName !== 'INPUT').map((x) => `${x.className}: ${x.textContent!.slice(0, 40)}`))
  expect.soft(wide, name).toEqual([])
  expect.soft(await barriers(page), name).toEqual([])
}
const everyScreen = async (page: Page, screens: readonly string[], lang: string, bad: RegExp): Promise<void> => {
  for (const s of screens) {
    await page.goto(`./#/${s}`)
    await expect(page.locator('main, .message').first()).toBeVisible()
    await page.clock.runFor(400)
    await look(page, s, lang, bad)
  }
}
// In parts, so they run side by side
for (const part of [0, 1, 2]) {
const screens = SCREENS.filter((_, i) => i % 3 === part)
test(`every screen in English, part ${part + 1}: nothing Arabic is left, and nothing is cut off`, async ({ page }) => {
  const problems = await open(page, { template: 'upperLower', past: PAST, choices: { language: 'en' } })
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
  await everyScreen(page, screens, 'en', ARABIC)
  expect(problems).toEqual([])
})
test(`every screen with the digits ٠١٢٣, part ${part + 1}: no 123 is left`, async ({ page }) => {
  await open(page, { template: 'upperLower', past: PAST, choices: { digits: '١٢٣' } })
  await everyScreen(page, screens, 'ar', /[0-9]/)
})
}
test('a whole workout in English with pounds', async ({ page }) => {
  const problems = await open(page, { past: [[2, 'full', 60, 12]], choices: { language: 'en', unit: 'lb' } })
  const see = (name: string) => look(page, name, 'en', ARABIC)
  await see('start')
  await tap(page, 'Start workout')
  await see('warm-up')
  await tap(page, 'Skip the warm-up')
  await see('skip')
  await tap(page, 'Skip the walk')
  await expect(page.getByText(/^Exercise 1 of/)).toBeVisible()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Leg press')
  await see('warm-up-set')
  await tap(page, 'Warm-up done')
  await tap(page, 'Warm-up done')
  // 60 kilos were 132 pounds, and this machine has 125 and 145
  await expect(page.getByRole('button', { name: /Type the weight: 145 lb/ })).toBeVisible()
  await tap(page, 'More weight')
  await tap(page, /Type the weight: 165 lb/)
  await see('type')
  await page.getByRole('textbox').fill('152.5')
  await tap(page, 'Save')
  await expect(page.getByRole('button', { name: /Type the weight: 152.5 lb/ })).toBeVisible()
  await see('set')
  await tap(page, 'Options')
  await see('menu')
  await page.keyboard.press('Escape')
  await tap(page, 'Machine not free?')
  await see('machine')
  await page.keyboard.press('Escape')
  await tap(page, 'Set 1 done')
  await see('rest')
  await tap(page, 'Start set 2')
  await tap(page, 'Options')
  await tap(page, /^End the workout now/)
  await expect(page.getByText(/1 set, 8 reps, 152.5 lb|1 set, \d+ reps, 152.5 lb/)).toBeVisible()
  await see('finish')
  expect(problems).toEqual([])
})
const LANGUAGES = [['en', ARABIC, { language: 'en' }], ['ar', /[0-9]/, { digits: '١٢٣' }]] as const
for (const [lang, bad, choices] of LANGUAGES) for (const half of [0, 1]) test(`every answer in Learn, with its picture and its sources (${lang}, half ${half + 1})`, async ({ page }) => {
  await open(page, { choices })
  for (const id of ROUNDS.flat().filter((_, i) => i % 2 === half)) {
    await page.goto(`./#/question/${id}`)
    await page.getByRole('radio').first().click()
    await page.locator('.foot .go').click()
    await expect(page.locator('main.answer')).toBeVisible()
    await page.clock.runFor(900)
    await look(page, `answer-${id}`, lang, bad)
    await page.locator('.foot .text').click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await look(page, `sources-${id}`, lang, bad)
    await page.keyboard.press('Escape')
  }
})
for (const { warm, part, ids } of FOUR) test(`every exercise fits in English with pounds too (${warm ? 'warm-up' : 'set'}, part ${part + 1} of 4)`, async ({ page }) => {
  await open(page, { choices: { language: 'en', unit: 'lb' } })
  await tap(page, 'Start workout')
  await tap(page, 'Skip the warm-up')
  await tap(page, 'Skip the walk')
  await expect(page.getByText(/^Exercise 1 of/)).toBeVisible()
  await everyExerciseFits(page, ids, warm)
})
test('front and back stand under the right half of the picture in both languages', async ({ page }) => {
  await open(page, { choices: { language: 'en' } })
  await page.goto('./#/exercise/benchPress')
  const x = async (name: string) => (await page.locator('.sides').getByText(name, { exact: true }).boundingBox())!.x
  // The picture always has the front on its right half
  expect(await x('Front')).toBeGreaterThan(await x('Back'))
  await expect(page.getByText('Its name in the gym')).toHaveCount(0)
  await page.goto('./#/exercise/chestMachine')
  await expect(page.getByText('Its name in the gym: Chest Press')).toBeVisible()
})
test('Android hears which language was chosen', async ({ page }) => {
  await onPhone(page)
  await open(page)
  expect(await lastCall(page, 'setLanguage')).toEqual({ language: 'ar' })
  await page.goto('./#/account')
  await tap(page, /^اللغة/)
  await expect(page.getByRole('button', { name: /^وحدة الوزن/ })).toBeVisible()
  await tap(page, /^اللغة/)
  await tap(page, 'English')
  await expect(page.getByRole('button', { name: /^First day of the week/ })).toBeVisible()
  expect(await lastCall(page, 'setLanguage')).toEqual({ language: 'en' })
})
test('the first screen offers English, and the choice stays', async ({ page }) => {
  await open(page, { fresh: true })
  await tap(page, 'English')
  await expect(page.getByRole('button', { name: 'العربية' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await tap(page, 'Skip')
  await expect(page).toHaveTitle('Training Log')
  await page.goto('./#/today')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await tap(page, 'العربية')
  await expect(page.getByRole('button', { name: 'تخطَّ' })).toBeVisible()
})
test('language, unit and digits are changed in the settings, and the weights stay', async ({ page }) => {
  await open(page, { past: [[2, 'full', 60]] })
  await page.goto('./#/account/language')
  await tap(page, /وحدة الوزن/)
  await tap(page, 'باوند')
  await expect(page.getByRole('button', { name: /وحدة الوزن باوند/ })).toBeVisible()
  await tap(page, /شكل الأرقام/)
  await tap(page, '١ ٢ ٣')
  await expect(page.getByRole('button', { name: /شكل الأرقام ١ ٢ ٣/ })).toBeVisible()
  await page.goto('./#/record/past-0')
  await expect(page.getByText(/١٣٢٫٢٥ باوند/).first()).toBeVisible()
  await page.goto('./#/account/language')
  await tap(page, /\(Language\)/)
  await tap(page, 'English')
  await expect(page.getByRole('button', { name: /^First day of the week/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /Digits/ })).toHaveCount(0)
  await tap(page, /Weights in/)
  await tap(page, /Kilos/)
  await page.goto('./#/record/past-0')
  await expect(page.getByText(/60 kg/).first()).toBeVisible()
})
