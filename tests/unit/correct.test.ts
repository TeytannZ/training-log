import { expect, test } from 'vitest'
import { addSetLike, canRemoveSet, removeSet, setWeights } from '../../src/domain/correct'
import { addForgotten, sessionsOf } from '../../src/domain/session'
import type { Workout } from '../../src/domain/types'
import { KG, set } from './helpers'

const DAY = new Date(2026, 11, 20, 18).getTime()
const at = (kg: number, count: number) => ({ ...set(kg, count), at: DAY })
const w: Workout = {
  id: 'w', day: '2026-12-20', key: 'full', at: 0, rest: null, started: DAY, ended: DAY, changed: 1,
  items: [{ exercise: 'squat', sets: 3, warmups: [], warmupsDone: 0, weight: 0, goal: { weight: 0, count: 8, why: 'same' }, log: [at(60, 8), at(60, 7)] }],
}
const weights = (x: Workout) => x.items[0]!.log.map((s) => s.weight / KG)

test('one weight for all sets, or for one of them', () => {
  expect(weights(setWeights(w, 0, null, 65 * KG, 9))).toEqual([65, 65])
  expect(weights(setWeights(w, 0, 1, 55 * KG, 9))).toEqual([60, 55])
  expect(setWeights(w, 0, 1, 55 * KG, 9).changed).toBe(9)
})
test('a set too many goes, a forgotten one is a copy of the last', () => {
  expect(removeSet(w, 0, 0, 9).items[0]!.log.map((s) => s.count)).toEqual([7])
  expect(addSetLike(w, 0, 9).items[0]!.log.map((s) => s.count)).toEqual([8, 7, 7])
  expect(addSetLike(w, 0, 9).items[0]!.log[2]!.at).toBe(DAY)
})
test('the only set of a workout stays. Deleting the whole workout is something else', () => {
  expect(canRemoveSet(w)).toBe(true)
  expect(canRemoveSet(removeSet(w, 0, 0, 9))).toBe(false)
})
test('weights remembered days later never change a suggestion or a chart', () => {
  const later = addForgotten(w, 'legPress', 3, 200 * KG, 8, DAY + 3 * 86_400_000)
  expect(sessionsOf('legPress', [later])).toEqual([])
  expect(sessionsOf('squat', [later])).toHaveLength(1)
  expect(sessionsOf('legPress', [addForgotten(w, 'legPress', 3, 200 * KG, 8, DAY + 3_600_000)])).toHaveLength(1)
})
