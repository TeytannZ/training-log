// Opens the real app with made-up data only. The clock says Wednesday 23 December 2026, 18:00.
import { expect, type Page } from '@playwright/test'
import { EXERCISES, SLOTS } from '../../src/content/exercises.ts'
import type { Choices } from '../../src/platform/choices.ts'
import type { Place, Workout } from '../../src/domain/types.ts'
import { buildPlan } from '../../src/domain/plans.ts'
import type { TemplateId } from '../../src/domain/types.ts'

export const NOW = new Date('2026-12-23T18:00:00+02:00')
/** Finished workouts, as [days ago, which, kilos for every exercise] */
export type Past = [ago: number, key: string, kilos?: number, count?: number]

const record = ([ago, key, kilos, count = 8]: Past, items: readonly { exercise: string; sets: number }[], i: number): Workout => {
  const at = NOW.getTime() - ago * 86_400_000
  const day = new Date(at).toISOString().slice(0, 10)
  const base = { id: `past-${i}`, day, key, at: 0, rest: null, started: at, ended: at, changed: at }
  if (kilos === undefined) return { ...base, byHand: true, items: [] }
  return {
    ...base,
    items: items.map(({ exercise, sets }) => {
      const weight = EXERCISES[exercise]!.kind === 'weight' ? kilos * 1000 : 0
      return { exercise, sets, warmups: [], warmupsDone: 0, weight, goal: { weight, count, why: 'same' as const }, log: Array.from({ length: sets }, () => ({ weight, count, at })) }
    }),
  }
}
/** fresh: a new phone, before the questions. Without a template: a beginner, whole body, 3 days */
export interface Start { fresh?: boolean; template?: TemplateId; past?: Past[]; at?: Date; place?: Place
  /** Every workout has only these */
  only?: string[]
  choices?: Partial<Choices> }
export const open = async (page: Page, { fresh, template, past = [], at = NOW, place = 'gym', only, choices }: Start = {}): Promise<string[]> => {
  const problems: string[] = []
  page.on('pageerror', (e) => problems.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()) })
  await page.clock.install({ time: at })
  // Only when nothing was chosen yet, so a test can still change it
  if (choices) await page.addInitScript((x) => { if (!localStorage.getItem('choices')) localStorage.setItem('choices', x) }, JSON.stringify(choices))
  await page.goto('./')
  await expect(page.locator('.intro')).toBeVisible()
  if (fresh) return problems
  const person = { experience: template ? 2 as const : 0 as const, slow: false, place, missing: [], learned: [] }
  const plan = buildPlan(template ?? 'full3', person, EXERCISES, SLOTS, NOW.getTime(), 'test-plan')
  if (only) for (const w of plan.workouts) w.items = only.map((exercise) => ({ exercise, sets: 3 }))
  const workouts = past.map((p, i) => record(p, plan.workouts.find((w) => w.key === p[1])?.items ?? [], i))
  await page.evaluate(async (x) => {
    const db = await new Promise<IDBDatabase>((ok, no) => { const r = indexedDB.open('training-log'); r.addEventListener('success', () => ok(r.result)); r.addEventListener('error', () => no(r.error)) })
    const t = db.transaction(['plans', 'workouts', 'settings'], 'readwrite')
    t.objectStore('plans').put(x.plan)
    for (const w of x.workouts) t.objectStore('workouts').put(w)
    t.objectStore('settings').put({ key: 'me', person: x.person, plan: x.plan.id, choice: null, firstWeekday: 0, offerLesson: true, changed: 0 })
    await new Promise((ok) => { t.addEventListener('complete', ok) })
    db.close()
  }, { plan, workouts, person })
  await page.goto('./#/today')
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  return problems
}
export const tap = (page: Page, name: string | RegExp): Promise<void> => page.getByRole('button', { name }).last().click()
/** From the first screen to the first exercise, without waiting for the walk */
export const toWorkout = async (page: Page): Promise<void> => {
  await tap(page, 'ابدأ التمرين')
  await tap(page, 'تخطَّ الإحماء')
  await tap(page, 'تخطَّ المشي')
  await expect(page.getByText(/^التمرين 1 من/)).toBeVisible()
}
