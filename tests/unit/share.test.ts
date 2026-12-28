import { expect, test } from 'vitest'
import { CODES } from '../../src/content/codes'
import { EXERCISES, SLOTS } from '../../src/content/exercises'
import { addExercise, rename, setDay } from '../../src/domain/edit'
import { ownExercise } from '../../src/domain/own'
import { buildPlan } from '../../src/domain/plans'
import { pack, unpack } from '../../src/domain/share'

const P = { experience: 2 as const, slow: false, place: 'gym' as const, missing: [], learned: [] }
const plan = buildPlan('pushPullLegs', P, EXERCISES, SLOTS, 1, 'p')
const read = (text: string) => unpack(text, CODES, EXERCISES, (n) => `new${n}`, 7)

test('every exercise has a code of its own that never changes', () => {
  expect(new Set(CODES).size).toBe(CODES.length)
  for (const id of Object.keys(EXERCISES)) expect(CODES, id).toContain(id)
  expect(CODES.slice(0, 16)).toEqual(['benchPress', 'inclineBench', 'chestMachine', 'dumbbellBench', 'pushUp', 'legPress', 'squat', 'gobletSquat', 'legCurl', 'deadlift', 'seatedRow', 'dumbbellRow', 'shoulderMachine', 'dumbbellPress', 'ropeTriceps', 'dumbbellTriceps'])
})
test('a schedule comes out as it went in, and stays short enough for an easy code', () => {
  const text = pack(plan, CODES, EXERCISES)
  expect(text).toMatch(/^[\w.~%-]+$/)
  expect(text.length).toBeLessThan(200)
  expect(read(text)).toEqual({ plan: { ...plan, id: 'new0', changed: 7 }, own: [] })
})
test('own names and own exercises travel too', () => {
  const own = ownExercise('own-1', 'سحب بالحبل', EXERCISES.seatedRow!)
  const all = { ...EXERCISES, [own.id]: own }
  const mine = addExercise(rename(setDay(plan, 6, 'push', 2), 'push', 'يوم الصدر', 2), 'push', 'own-1', 4, 2)
  const got = read(pack(mine, CODES, all))!
  expect(got.plan.template).toBe('own')
  expect(got.plan.workouts[0]!.name).toBe('يوم الصدر')
  expect(got.plan.workouts[0]!.items.at(-1)).toEqual({ exercise: 'new1', sets: 4 })
  expect(got.own).toEqual([{ ...own, id: 'new1' }])
})
test('a workout with more than 20 exercises can be read too', () => {
  const many = Object.keys(EXERCISES).slice(0, 30).map((exercise) => ({ exercise, sets: 1 }))
  const long = { ...plan, workouts: plan.workouts.map((w, i) => (i === 0 ? { ...w, items: many } : w)) }
  expect(read(pack(long, CODES, EXERCISES))?.plan.workouts[0]!.items).toEqual(many)
})
test.each(['', 'x', '1', '9.full3', '1.full3.a______.a003', '1.zzz.a______.a~003', '1.own.a______.a~zz3', '1.own.b______.a~003', '1.own._______.a~003', '1.own.a______.a~000', '1.own.a______.a~%E0%A4%A~003', `1.own.a______.a~${'003'.repeat(200)}`])('a broken link gives nothing: %s', (text) => {
  expect(read(text)).toBeNull()
})
