import { expect, test } from 'vitest'
import { EXERCISES, SLOTS } from '../../src/content/exercises'
import * as edit from '../../src/domain/edit'
import { buildPlan } from '../../src/domain/plans'

const P = { experience: 2 as const, slow: false, place: 'gym' as const, missing: [], learned: [] }
const plan = buildPlan('upperLower', P, EXERCISES, SLOTS, 1, 'p')
const first = (p: typeof plan) => p.workouts[0]!.items.map((i) => i.exercise)

test('an own schedule begins with one empty workout, three days a week', () => {
  const own = edit.blank('x', 5)
  expect(own).toMatchObject({ id: 'x', template: 'own', week: ['a', null, 'a', null, 'a', null, null], workouts: [{ key: 'a', items: [] }], changed: 5 })
})
test('a day can get another workout or rest, and then it is an own schedule', () => {
  const p = edit.setDay(plan, 2, 'lower', 9)
  expect(p.week[2]).toBe('lower')
  expect(p.template).toBe('own')
  expect(p.changed).toBe(9)
})
test('the last training day stays, because a schedule needs one', () => {
  const one = { ...plan, week: ['upper', null, null, null, null, null, null] }
  expect(edit.setDay(one, 0, null, 9)).toBe(one)
})
test('exercises can be added once, removed, moved and given 1 to 8 sets', () => {
  const more = edit.addExercise(plan, 'upper', 'pushUp', 3, 9)
  expect(first(more).at(-1)).toBe('pushUp')
  expect(edit.addExercise(more, 'upper', 'pushUp', 3, 9)).toBe(more)
  expect(first(edit.removeExercise(plan, 'upper', 'benchPress', 9))).not.toContain('benchPress')
  expect(first(edit.moveExercise(plan, 'upper', 'benchPress', 1, 9)).slice(0, 2)).toEqual([first(plan)[1], 'benchPress'])
  expect(edit.moveExercise(plan, 'upper', 'benchPress', -1, 9)).toBe(plan)
  expect(edit.moreSets(plan, 'upper', 'benchPress', 12, 9).workouts[0]!.items[0]!.sets).toBe(8)
  expect(edit.moreSets(plan, 'upper', 'benchPress', -12, 9).workouts[0]!.items[0]!.sets).toBe(1)
})
test('a new workout gets the next free letter and the first free day', () => {
  const p = edit.addWorkout(edit.blank('x', 5), 6)
  expect(p.workouts.map((w) => w.key)).toEqual(['a', 'b'])
  expect(p.week).toEqual(['a', 'b', 'a', null, 'a', null, null])
  expect(edit.addWorkout(edit.removeWorkout(p, 'a', 7), 8).workouts.map((w) => w.key)).toEqual(['b', 'a'])
})
test('removing a workout turns its days into rest. The only one stays', () => {
  const p = edit.removeWorkout(plan, 'upper', 9)
  expect(p.workouts.map((w) => w.key)).toEqual(['lower'])
  expect(p.week).toEqual([null, 'lower', null, null, 'lower', null, null])
  expect(edit.removeWorkout(p, 'lower', 9)).toBe(p)
})
test('when the last trained workout leaves the week, the other takes its first day', () => {
  const two = edit.addWorkout(edit.blank('x', 5), 6)
  const only = { ...two, week: ['a', null, null, null, null, null, null] }
  expect(edit.removeWorkout(only, 'a', 7).week[0]).toBe('b')
})
test('a name is trimmed, and an empty one goes back to the usual name', () => {
  expect(edit.rename(plan, 'upper', '  يوم الصدر ', 9).workouts[0]!.name).toBe('يوم الصدر')
  expect(edit.rename(plan, 'upper', '  ', 9).workouts[0]!.name).toBeUndefined()
})
