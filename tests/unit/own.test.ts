import { expect, test } from 'vitest'
import { EXERCISES, SLOTS } from '../../src/content/exercises'
import { home, schemeOf } from '../../src/domain/home'
import { blank } from '../../src/domain/edit'
import { ownExercise, ownPlain } from '../../src/domain/own'
import { buildPlan } from '../../src/domain/plans'
import { find, plain } from '../../src/domain/search'

const P = { experience: 2 as const, slow: false, place: 'gym' as const, missing: [], learned: [] }

test('an own exercise takes the numbers and muscles of the one it looks like', () => {
  expect(ownExercise('o', ' سحب ', EXERCISES.seatedRow!)).toEqual({ ...EXERCISES.seatedRow, id: 'o', instead: [], safety: 'alone', own: { name: 'سحب', like: 'seatedRow' } })
})
test('without a similar one, it needs only its muscle and its kind', () => {
  expect(ownPlain('o', 'بلانك', 'abs', 'timed')).toMatchObject({ kind: 'timed', most: ['abs'], range: [20, 60], step: 0, own: { name: 'بلانك', like: null } })
  expect(ownPlain('o', 'x', 'chest', 'weight')).toMatchObject({ kind: 'weight', range: [8, 12], step: 2500 })
})
test('an own schedule without exercises asks for them, and workouts without exercises never come up', () => {
  const plan = blank('x', 1)
  const h = home({ person: P, plan, workouts: [], choice: null, firstWeekday: 0 }, EXERCISES, Date.now())
  expect(h.mode).toBe('empty')
  const two = { ...buildPlan('upperLower', P, EXERCISES, SLOTS, 1, 'p') }
  two.workouts = [two.workouts[0]!, { key: 'lower', items: [] }]
  expect(schemeOf(two, EXERCISES)).toMatchObject({ week: ['upper', null, null, 'upper', null, null, null], workouts: [{ key: 'upper', groups: ['push', 'pull'] }] })
})
test('Arabic is searched the way people type it', () => {
  expect(plain('إطَالَة الفَخْذ')).toBe('اطاله الفخذ')
  const words = { a: 'بنش مائل Incline Bench Press', b: 'جهاز الصدر Chest Press', c: 'سكوات' }
  expect(find('مايل', words)).toEqual(['a'])
  expect(find('PRESS chest', words)).toEqual(['b'])
  expect(find('  ', words)).toEqual(['a', 'b', 'c'])
  expect(find('السكوات', words)).toEqual(['c'])
})
