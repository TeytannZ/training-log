// The one test with Google's real sign-in window code. The window itself belongs to the test server, so no real account is used.
import { expect, test } from '@playwright/test'
import { tap } from './people.ts'

const proxy = process.env.HTTPS_PROXY
test.use({ ignoreHTTPSErrors: !!proxy, launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(proxy ? { proxy: { server: proxy, bypass: 'localhost,127.0.0.1' } } : {}) } })
test('the window opens on the tap. Closing it says so, and choosing an account goes on', async ({ page }) => {
  await page.goto('/')
  await tap(page, 'هيا نبدأ')
  // Seen before anybody signs in, without a tap
  await expect(page.getByText('النصائح هنا عامة، ولا تغني عن الطبيب. التطبيق لمن عمره 18 سنة أو أكثر.')).toBeInViewport({ ratio: 1 })
  const closed = page.waitForEvent('popup')
  await tap(page, 'ادخل بحساب Google')
  const first = await closed
  await expect(first.getByText('Add new account')).toBeVisible()
  await first.close()
  await expect(page.getByText('أُغلقت نافذة Google قبل أن تنتهي. جرّب مرة أخرى.')).toBeVisible({ timeout: 20_000 })
  const opened = page.waitForEvent('popup')
  await tap(page, 'ادخل بحساب Google')
  const second = await opened
  // That page is not ours. It moves, and it hears a click only after all of it has loaded
  await expect(async () => {
    await second.getByText('Add new account').dispatchEvent('click')
    await second.locator('#autogen-button').dispatchEvent('click')
    await expect(second.locator('#email-input')).toHaveValue(/@/, { timeout: 1000 })
  }).toPass()
  await second.locator('#sign-in').dispatchEvent('click')
  await expect(page.getByRole('heading', { name: 'وصل طلبك' })).toBeVisible({ timeout: 20_000 })
})
