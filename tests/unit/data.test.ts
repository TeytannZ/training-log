import 'fake-indexeddb/auto'
import { beforeEach, expect, test } from 'vitest'
import { db } from '../../src/data/db'
import * as backup from '../../src/data/backup'
import * as store from '../../src/data/store'
import { finishSet } from '../../src/domain/session'
import { EXERCISES } from '../../src/content/exercises'

const NOW = new Date(2026, 11, 23, 18).getTime()
beforeEach(async () => { await db.delete(); await db.open() })

const begin = (): Promise<void> => store.setUp({ experience: 0, slow: false, place: 'gym', missing: [], learned: [] }, 'full3', NOW)
const now = async (): Promise<store.Loaded> => { const d = await store.load(); if (!d) throw new Error('nothing there'); return d }

test('the first opening makes a plan, the second keeps it', async () => {
  await begin()
  const first = await now()
  expect(first.plan.workouts[0]!.items.length).toBeGreaterThan(3)
  await store.prepare(NOW + 5)
  expect((await now()).plan.id).toBe(first.plan.id)
})
test('a started workout is on the phone at once, and every tap is added to the last one', async () => {
  await begin()
  const id = await store.begin(NOW)
  await Promise.all([1, 2, 3].map(() => store.change(id, (w) => ({ ...w, items: w.items.map((x, i) => (i ? x : { ...x, weight: x.weight + 1000 })) }))))
  const w = (await now()).workouts[0]!
  expect(w.items[0]!.weight).toBe(20_000 + 3000)
})
test('tapping start twice still makes one workout', async () => {
  await begin()
  const [a, b] = await Promise.all([store.begin(NOW), store.begin(NOW)])
  expect(a).toBe(b)
  expect((await now()).workouts).toHaveLength(1)
})
test('no second workout after today is finished', async () => {
  await begin()
  const id = await store.begin(NOW)
  await store.change(id, (w) => ({ ...finishSet(w, EXERCISES, NOW), rest: null, ended: NOW }))
  expect(await store.begin(NOW + 60_000)).toBe(id)
  expect((await now()).workouts).toHaveLength(1)
})
test('a workout forgotten yesterday is closed when the app opens', async () => {
  await begin()
  const id = await store.begin(NOW)
  await store.change(id, (w) => finishSet(w, EXERCISES, NOW))
  await store.prepare(NOW + 12 * 3_600_000)
  expect((await now()).workouts[0]!.ended).toBe(NOW)
})
test('a day takes one workout only, and undo removes it', async () => {
  await begin()
  expect(await store.logDay('2026-12-22', 'full', NOW)).not.toBeNull()
  expect(await store.logDay('2026-12-22', 'full', NOW)).toBeNull()
  expect(await store.logDay('2026-12-24', 'full', NOW)).toBeNull()
  const [w] = (await now()).workouts
  await store.remove(w!.id, NOW)
  expect((await now()).workouts).toHaveLength(0)
  expect(await db.workouts.get(w!.id)).toMatchObject({ deleted: true })
})
test("a machine that the gym doesn't have leaves the plan and is remembered", async () => {
  await begin()
  const id = await store.begin(NOW)
  await store.replaceNow(id, 'gobletSquat', true, NOW)
  const d = await now()
  expect(d.person.missing).toEqual(['legPress'])
  expect(d.plan.workouts[0]!.items.map((i) => i.exercise)).toContain('gobletSquat')
  expect(d.workouts[0]!.items[0]!.exercise).toBe('gobletSquat')
})

test('marking a machine as missing changes the schedule, and an own exercise that is removed leaves the schedule but not the history', async () => {
  await begin()
  const id = (await now()).plan.workouts[0]!.items[0]!.exercise
  await store.setMissing(id, true, NOW)
  let d = await now()
  expect(d.person.missing).toEqual([id])
  expect(d.plan.workouts[0]!.items.map((i) => i.exercise)).not.toContain(id)
  await store.setMissing(id, false, NOW)
  expect((await now()).person.missing).toEqual([])
  const { ownExercise } = await import('../../src/domain/own')
  const { addExercise } = await import('../../src/domain/edit')
  await store.saveOwn(ownExercise('own-1', 'سحب', EXERCISES.seatedRow!), NOW)
  await store.changePlan((p) => addExercise(p, 'full', 'own-1', 3, NOW), NOW)
  d = await now()
  expect(d.all['own-1']!.own!.name).toBe('سحب')
  expect(d.plan.workouts[0]!.items.at(-1)!.exercise).toBe('own-1')
  await store.removeOwn('own-1', NOW)
  d = await now()
  expect(d.plan.workouts[0]!.items.map((i) => i.exercise)).not.toContain('own-1')
  expect(d.all['own-1']).toBeDefined()
  expect(d.removed).toEqual(['own-1'])
})
test('an own schedule starts empty, and the earlier one can come back', async () => {
  await begin()
  const before = (await now()).plan.id
  await store.setUp((await now()).person, 'own', NOW)
  expect((await now()).plan).toMatchObject({ template: 'own', workouts: [{ key: 'a', items: [] }] })
  await store.switchPlan(before, NOW)
  expect((await now()).plan.id).toBe(before)
})
test('a note and a watched lesson are remembered for each exercise', async () => {
  await begin()
  expect(await now()).toMatchObject({ seen: [], notes: {} })
  await store.sawLesson('squat', NOW)
  await store.sawLesson('squat', NOW)
  await store.setNote('legPress', '  المقعد على 4 ', NOW)
  expect(await now()).toMatchObject({ seen: ['squat'], notes: { legPress: 'المقعد على 4' } })
  await store.setNote('legPress', ' ', NOW)
  expect((await now()).notes).toEqual({})
})
test('answers of the Learn tab are remembered, and the newest one counts', async () => {
  await begin()
  expect((await now()).answers).toEqual({})
  await store.answerQuestion('sore', 'wrong', NOW)
  await store.answerQuestion('pow', 'unsure', NOW)
  await store.answerQuestion('sore', 'right', NOW)
  expect((await now()).answers).toEqual({ sore: 'right', pow: 'unsure' })
})

test('a copy goes to a file and comes back on a new phone, with the schedule and the settings', async () => {
  await begin()
  const id = await store.begin(NOW)
  await store.change(id, (w) => ({ ...finishSet(w, EXERCISES, NOW), ended: NOW, rest: null }))
  await store.setNote('legPress', 'المقعد 4', NOW)
  const before = await now()
  const text = await backup.makeBackup(NOW)
  await backup.markBackedUp(NOW)
  expect((await now()).backedUp).toBe(NOW)
  await db.delete(); await db.open()
  const file = backup.openBackup(text)
  if ('problem' in file) throw new Error(file.problem)
  expect(await backup.freshIn(file.data, NOW)).toBe(1)
  await backup.restore(file, NOW)
  expect(await now()).toEqual({ ...before, backedUp: NOW })
  expect(await backup.freshIn(file.data, NOW)).toBe(0)
})
test('a broken file writes nothing', async () => {
  await begin()
  const before = await now()
  expect(backup.openBackup('{"app":"training-log","format":1}')).toEqual({ problem: 'broken' })
  expect(await now()).toEqual(before)
})
