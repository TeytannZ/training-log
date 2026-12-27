// The 3D pictures in long lists. Each one costs a phone real work.
import { expect, test, type Page } from '@playwright/test'
import { open } from './open.ts'

/** How many small pictures have something in them */
const drawn = (page: Page): Promise<number> => page.locator('.thumb canvas').evaluateAll((all) => (all as HTMLCanvasElement[]).filter((c) => c.width > 0 && c.height > 0 && c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data.some((x) => x > 0)).length)
test('a long list draws the pictures near the screen, and the others when they come closer', async ({ page }) => {
  const problems = await open(page)
  await page.goto('./#/library')
  const all = page.locator('.thumb canvas')
  await expect.poll(() => all.count()).toBeGreaterThan(30)
  await expect.poll(() => drawn(page)).toBeGreaterThan(5)
  await page.waitForTimeout(1500)
  expect(await drawn(page)).toBeLessThan(20)
  for (let i = 0; i < await all.count(); i += 4) { await all.nth(i).scrollIntoViewIfNeeded(); await page.waitForTimeout(60) }
  await all.last().scrollIntoViewIfNeeded()
  const total = await all.count()
  await expect.poll(() => drawn(page)).toBe(total)
  expect(problems).toEqual([])
})
