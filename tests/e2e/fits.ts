// Every exercise on the workout screen: nothing to scroll, nothing too small to tap, and the picture stays large enough.
import { expect, type Page } from '@playwright/test'
import { EXERCISES } from '../../src/content/exercises.ts'

const IDS = Object.keys(EXERCISES)
/** In small groups, because each exercise loads the app again and GitHub's computers are slow */
export const FOUR = [false, true].flatMap((warm) => [0, 1, 2, 3].map((part) => ({ warm, part, ids: IDS.filter((_, i) => i % 4 === part) })))
/** Starts on the workout screen */
export const everyExerciseFits = async (page: Page, ids: readonly string[], warm: boolean): Promise<void> => {
  for (const id of ids) {
    const kilos = EXERCISES[id]!.kind === 'weight' ? 122_500 : 0
    await page.evaluate(async (x) => {
      const db = await new Promise<IDBDatabase>((ok) => { const r = indexedDB.open('training-log'); r.addEventListener('success', () => ok(r.result)) })
      const s = db.transaction('workouts', 'readwrite').objectStore('workouts')
      await new Promise((ok) => {
        const all = s.getAll()
        all.addEventListener('success', () => {
          const w = all.result[0]
          w.items[0] = { exercise: x.id, sets: 3, log: [], warmups: x.warm ? [100_000] : [], warmupsDone: 0, weight: x.kilos, goal: { weight: 1000, count: 10, why: 'same' } }
          s.put(w).addEventListener('success', ok)
        })
      })
      db.close()
    }, { id, kilos, warm })
    await page.reload()
    await expect(page.locator('.exercise-name')).toBeVisible()
    const over = await page.locator('main').evaluate((m) => m.scrollHeight - m.clientHeight)
    expect(over, `${id} is taller than the screen`).toBeLessThanOrEqual(0)
    const small = await page.locator('button').evaluateAll((all) => all.filter((b) => { const r = b.getBoundingClientRect(); return r.height < 43.5 || r.width < 43.5 }).map((b) => b.textContent))
    expect(small, id).toEqual([])
    expect(await page.locator('.picture canvas').first().evaluate((c) => c.clientHeight), `${id}: picture`).toBeGreaterThan(85)
  }
}
