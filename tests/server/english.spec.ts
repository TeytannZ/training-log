import { expect, test, type Page } from '@playwright/test'
import { ARABIC, barriers, read } from '../e2e/reach.ts'
import { memberOf, phoneOf, setStatus, someone, tap } from './people.ts'

const shots = process.env.SHOTS
let n = 0
const look = async (page: Page, name: string): Promise<void> => {
  await page.waitForTimeout(300)
  if (shots) await page.screenshot({ path: `${shots}/people-${test.info().project.name}-${n++}-${name}.png` })
  // The people of the other journeys have Arabic names. All made-up names end with a number
  expect.soft((await read(page, 'en')).filter((w) => ARABIC.test(w) && !/ \d+$/.test(w)), name).toEqual([])
  expect.soft(await barriers(page), name).toEqual([])
}
test('signing in, waiting, the list of people and the account in English', async ({ browser }) => {
  const [boss, sara] = [someone('Owner'), someone('Sara')]
  const [one, two] = [await phoneOf(browser, boss), await phoneOf(browser, sara)]
  for (const { page } of [one, two]) {
    await page.goto('/')
    await tap(page, 'English')
    await tap(page, "Let's start")
    await expect(page.getByRole('button', { name: 'Sign in with Google' })).toBeVisible()
    // Seen before anybody signs in, without a tap
    await expect(page.getByText('General advice, not medical advice. For adults, 18 and over.')).toBeInViewport({ ratio: 1 })
  }
  await look(two.page, 'sign-in')
  await tap(two.page, 'What do we keep about you?')
  await look(two.page, 'privacy')
  await tap(two.page, 'Done')
  await tap(two.page, 'Sign in with Google')
  await expect(two.page.getByRole('heading', { name: 'Your request arrived' })).toBeVisible()
  await look(two.page, 'waiting')

  await tap(one.page, 'Sign in with Google')
  // The first look at the server must be over. Otherwise it may already see the owner, and the button is gone before the tap
  await expect(one.page.getByRole('button', { name: 'Am I approved?' })).toBeEnabled()
  await setStatus(boss, 'owner')
  await tap(one.page, 'Am I approved?')
  for (const x of ['No, this is my first time', 'Next', 'At a gym', 'No, none of them']) await tap(one.page, x)
  await one.page.locator('.foot .go').click()
  await expect(one.page.locator('.tabs')).toBeVisible()
  await one.page.goto('/#/people')
  await expect(one.page.getByRole('button', { name: `Approve ${sara.name}`, exact: true })).toBeVisible()
  await look(one.page, 'people')
  await tap(one.page, `Approve ${sara.name}`)
  await expect.poll(async () => (await memberOf(sara))?.status).toBe('approved')
  await one.page.goto('/#/me')
  await expect(one.page.getByRole('status').first()).toBeVisible()
  await look(one.page, 'me')
  await one.page.goto('/#/account')
  await look(one.page, 'settings')
  await one.page.goto('/#/people')
  await tap(one.page, new RegExp(`^${sara.name}`)); await look(one.page, 'pause or delete')
  await tap(one.page, /^Delete the account/); await look(one.page, 'delete')
  await tap(one.page, 'Keep it')

  await setStatus(sara, 'removed')
  await tap(two.page, 'Am I approved?')
  await expect(two.page.getByRole('heading', { name: 'Your access is paused' })).toBeVisible()
  await look(two.page, 'paused')
  expect([...one.problems, ...two.problems]).toEqual([])
})
