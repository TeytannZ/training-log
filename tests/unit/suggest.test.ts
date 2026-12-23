import { expect, test } from 'vitest'
import { mostStruggled, shouldAsk, suggest } from '../../src/domain/suggest'
import { assisted, bench, KG, plank, pushup, session, set } from './helpers'

const T = '2026-12-23'
const kg = (r: { weight: number; count: number; why: string }) => [r.weight / KG, r.count, r.why]

test('the first time starts with the lightest there is', () => expect(kg(suggest(bench, [], T))).toEqual([20, 10, 'first']))
test('all sets reached the top: one step more, from the low number', () =>
  expect(kg(suggest(bench, [session('2026-12-20', set(60, 12), set(60, 12), set(60, 12))], T))).toEqual([62.5, 8, 'up']))
test('one set at the top is not enough', () =>
  expect(kg(suggest(bench, [session('2026-12-20', set(60, 12))], T))).toEqual([60, 12, 'same']))
test('otherwise the same weight and one more', () =>
  expect(kg(suggest(bench, [session('2026-12-20', set(60, 10), set(60, 9), set(60, 9))], T))).toEqual([60, 10, 'same']))
test('a tired last set with less weight does not lower the suggestion', () =>
  expect(kg(suggest(bench, [session('2026-12-20', set(60, 9), set(60, 9), set(50, 9))], T))).toEqual([60, 10, 'same']))
test('while the weight was being found, the last one counts', () =>
  expect(kg(suggest(bench, [session('2026-12-20', set(20, 10), set(25, 10), set(30, 9))], T))).toEqual([30, 10, 'same']))
test('missed the low number once: try again', () =>
  expect(kg(suggest(bench, [session('2026-12-20', set(60, 7), set(60, 6), set(60, 6))], T))).toEqual([60, 8, 'same']))
test('missed it in two workouts in a row: about a tenth less', () => {
  const low = [set(60, 7), set(60, 6), set(60, 6)]
  expect(kg(suggest(bench, [session('2026-12-16', ...low), session('2026-12-20', ...low)], T))).toEqual([55, 8, 'missed'])
})
test('three weeks away: about a tenth less', () => {
  expect(kg(suggest(bench, [session('2026-12-02', set(60, 12), set(60, 12))], T))).toEqual([55, 8, 'back'])
  expect(suggest(bench, [session('2026-12-03', set(60, 12), set(60, 12))], T).why).toBe('up')
})
test('the lightest weight cannot go lower after a break', () =>
  expect(kg(suggest(bench, [session('2026-10-02', set(20, 12))], T))).toEqual([20, 8, 'back']))
test('order of the records does not matter', () =>
  expect(suggest(bench, [session('2026-12-20', set(60, 9)), session('2026-12-10', set(40, 9))], T).weight).toBe(60 * KG))
test('without weights: one more, then told that it is the top', () => {
  expect(kg(suggest(pushup, [session('2026-12-20', set(0, 9), set(0, 8))], T))).toEqual([0, 9, 'same'])
  expect(kg(suggest(pushup, [session('2026-12-20', set(0, 15), set(0, 15))], T))).toEqual([0, 15, 'top'])
})
test('getting better on a helping machine means less help', () =>
  expect(kg(suggest(assisted, [session('2026-12-20', set(30, 12), set(30, 12))], T))).toEqual([25, 8, 'up']))
test('the heaviest help still goes up after a break', () =>
  expect(suggest(assisted, [session('2026-10-20', set(30, 12))], T).weight).toBe(35 * KG))
test('timed exercises grow by five seconds', () => {
  expect(kg(suggest(plank, [session('2026-12-20', set(0, 30), set(0, 30))], T))).toEqual([0, 35, 'same'])
  expect(suggest(plank, [], T).count).toBe(20)
})

test('"how was the weight?" is asked for a new exercise', () => expect(shouldAsk(bench, [], T)).toBe(true))
test('and stops after "right"', () =>
  expect(shouldAsk(bench, [session(T, set(20, 10, 'veryLight'), set(25, 10, 'right'))], T)).toBe(false))
test('it goes on after "light"', () => expect(shouldAsk(bench, [session(T, set(20, 10, 'light'))], T)).toBe(true))
test('it stops by itself after two good workouts, even if never answered', () => {
  const ok = [set(40, 10), set(40, 9)]
  expect(shouldAsk(bench, [session('2026-12-16', ...ok)], T)).toBe(true)
  expect(shouldAsk(bench, [session('2026-12-16', ...ok), session('2026-12-20', ...ok)], T)).toBe(false)
})
test('it comes back after three weeks away', () =>
  expect(shouldAsk(bench, [session('2026-11-30', set(40, 10, 'right'))], T)).toBe(true))
test('and after a new answer following the break it stops again', () =>
  expect(shouldAsk(bench, [session('2026-11-30', set(40, 10, 'right')), session(T, set(35, 10, 'right'))], T)).toBe(false))
test('it comes back after missing the low number twice in a row', () => {
  const low = [set(60, 6), set(60, 6)]
  expect(shouldAsk(bench, [session('2026-12-10', set(60, 9, 'right')), session('2026-12-16', ...low), session('2026-12-20', ...low)], T)).toBe(true)
})
test('never for exercises without weights', () => expect(shouldAsk(pushup, [], T)).toBe(false))

test('a hard time in most exercises is noticed, in one it is not', () => {
  const low = [session('2026-12-16', set(60, 6)), session('2026-12-20', set(60, 6))]
  const ok = [session('2026-12-16', set(60, 9)), session('2026-12-20', set(60, 9))]
  expect(mostStruggled([[bench, low], [bench, low], [bench, ok]])).toBe(true)
  expect(mostStruggled([[bench, low], [bench, ok], [bench, ok]])).toBe(false)
  expect(mostStruggled([[bench, low]])).toBe(false)
})
