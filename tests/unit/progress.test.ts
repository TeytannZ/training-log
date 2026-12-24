import { describe, expect, test } from 'vitest'
import { bestOf, headline, monthOf, progressOf, setsAWeek, trainedDays } from '../../src/domain/progress'
import type { Exercise, SetRecord, Workout } from '../../src/domain/types'
import { assisted, bench, KG, plank, pushup, session, set } from './helpers'

const three = (kg: number, count: number): SetRecord[] => [set(kg, count), set(kg, count), set(kg, count)]
const TODAY = '2026-12-23'

describe('from the day the weight was found until now', () => {
  test('the days of looking for the weight are not called progress', () => {
    const p = progressOf(bench, [
      session('2026-10-20', set(20, 10, 'veryLight'), set(30, 10, 'light'), set(40, 10, 'light')),
      session('2026-10-24', set(50, 10, 'right'), set(50, 10), set(50, 10)),
      session('2026-11-20', ...three(55, 9)), session('2026-12-23', ...three(60, 8)),
    ], TODAY)!
    expect(p.points.map((x) => x.value)).toEqual([50 * KG, 55 * KG, 60 * KG])
    expect(p).toMatchObject({ state: 'more', of: 'weight', by: 10 * KG, now: 60 * KG, days: 60 })
  })
  test('the same weight with more repetitions is progress too', () =>
    expect(progressOf(bench, [session('2026-12-01', set(50, 8, 'right'), set(50, 8)), session('2026-12-10', ...three(50, 11))], TODAY)).toMatchObject({ state: 'reps', by: 3, now: 50 * KG }))
  test('less than before is said plainly, without a minus', () =>
    expect(progressOf(bench, [session('2026-11-01', set(60, 8, 'right')), session('2026-12-10', ...three(55, 8))], TODAY)).toMatchObject({ state: 'same', by: 0, now: 55 * KG }))
  test('one day is only a beginning', () => {
    expect(progressOf(bench, [session('2026-12-10', set(50, 8, 'right'))], TODAY)).toMatchObject({ state: 'start' })
    expect(progressOf(bench, [session('2026-12-10', set(20, 10, 'light'))], TODAY)).toMatchObject({ state: 'start' })
    expect(progressOf(bench, [], TODAY)).toBeNull()
  })
  test('without weights the best set counts, and for a plank its seconds', () => {
    expect(progressOf(pushup, [session('2026-12-01', set(0, 8), set(0, 6)), session('2026-12-20', set(0, 12), set(0, 10))], TODAY)).toMatchObject({ state: 'more', of: 'count', by: 4, now: 12 })
    expect(progressOf(plank, [session('2026-12-01', set(0, 20)), session('2026-12-20', set(0, 45))], TODAY)).toMatchObject({ state: 'more', of: 'count', by: 25 })
  })
  test('on a helping machine less help is more', () =>
    expect(progressOf(assisted, [session('2026-12-01', set(40, 8, 'right')), session('2026-12-20', ...three(30, 8))], TODAY)).toMatchObject({ state: 'more', by: 10 * KG, now: 30 * KG }))
  test('a year at most, so the sentence stays about now', () =>
    expect(progressOf(bench, [session('2025-01-01', set(30, 8, 'right')), session('2026-02-01', ...three(50, 8)), session('2026-12-20', ...three(60, 8))], TODAY)).toMatchObject({ by: 10 * KG }))
  test('two workouts of one day, from two phones, are still one day', () =>
    expect(progressOf(pushup, [session('2026-12-20', set(0, 8)), session('2026-12-20', set(0, 12))], TODAY)).toMatchObject({ state: 'start' }))
  test('days in the wrong order are put right', () =>
    expect(progressOf(pushup, [session('2026-12-20', set(0, 12)), session('2026-12-01', set(0, 8))], TODAY)).toMatchObject({ by: 4 }))
})

describe('which exercise is shown first', () => {
  const row: Exercise = { ...bench, id: 'row', big: false }
  const up = (from: number, to: number, end = '2026-12-20') => [session('2026-11-01', set(from, 8, 'right')), session(end, ...three(to, 8))]
  const pick = (list: [Exercise, ReturnType<typeof up>][]) => headline(list.map(([e, h]) => progressOf(e, h, TODAY)!), TODAY)?.exercise.id
  test('a big exercise that went up comes before a small one', () => expect(pick([[row, up(10, 20)], [bench, up(50, 55)]])).toBe('bench'))
  test('one that went up comes before one that did not', () => expect(pick([[bench, up(50, 50)], [row, up(10, 12.5)]])).toBe('row'))
  test('one that nobody does any more comes last', () => expect(pick([[bench, up(40, 60, '2026-11-10')], [row, up(10, 10)]])).toBe('row'))
  test('nothing done, nothing shown', () => expect(pick([])).toBeUndefined())
})

describe('best numbers', () => {
  test('the heaviest weight with its most repetitions, on the first day it was done', () =>
    expect(bestOf(bench, [session('2026-12-01', set(60, 6)), session('2026-12-05', set(60, 8), set(50, 12)), session('2026-12-09', set(60, 8))]))
      .toEqual({ weight: 60 * KG, count: 8, day: '2026-12-05', estimate: 76 * KG }))
  test('the estimate stays a multiple of what can be read, and long sets give none', () =>
    expect(bestOf(bench, [session('2026-12-01', set(40, 15))])).toEqual({ weight: 40 * KG, count: 15, day: '2026-12-01', estimate: null }))
  test('without weights the most repetitions', () => expect(bestOf(pushup, [session('2026-12-01', set(0, 9)), session('2026-12-05', set(0, 14))])).toEqual({ weight: 0, count: 14, day: '2026-12-05', estimate: null }))
  test('the least help is the best help', () => expect(bestOf(assisted, [session('2026-12-01', set(40, 9)), session('2026-12-05', set(30, 8))])).toMatchObject({ weight: 30 * KG, estimate: null }))
  test('a set of zero is no record', () => expect(bestOf(bench, [session('2026-12-01', set(90, 0))])).toBeNull())
})

const done = (day: string, items: [string, number][], more: Partial<Workout> = {}): Workout => ({
  id: day, day, key: 'full', at: 0, rest: null, started: 0, ended: 1, changed: 1,
  items: items.map(([exercise, n]) => ({ exercise, sets: n, warmups: [], warmupsDone: 0, weight: 0, goal: { weight: 0, count: 8, why: 'same' }, log: Array.from({ length: n }, () => set(50, 8)) })), ...more,
})
describe('sets a week', () => {
  const all = { bench }
  test('the last four weeks, for each part of the body, half for helping', () => {
    const r = setsAWeek([done('2026-11-01', [['bench', 9]]), done('2026-12-01', [['bench', 4]]), done('2026-12-20', [['bench', 4]])], all, TODAY)
    expect(r.weeks).toBe(4)
    expect(r.parts.chest).toEqual({ sets: 2, muscles: [['chest', 2]] })
    expect(r.parts.arms).toEqual({ sets: 1, muscles: [['triceps', 1]] })
    expect(r.parts.legs).toEqual({ sets: 0, muscles: [] })
  })
  test('someone who began last week is not divided by four', () => {
    expect(setsAWeek([done('2026-12-20', [['bench', 6]])], all, TODAY)).toMatchObject({ weeks: 1, parts: { chest: { sets: 6 } } })
    expect(setsAWeek([done('2026-12-14', [['bench', 6]])], all, TODAY)).toMatchObject({ weeks: 2, parts: { chest: { sets: 3 } } })
  })
  test('nothing written: nothing to show', () => expect(setsAWeek([done('2026-12-20', [], { byHand: true })], all, TODAY).weeks).toBe(0))
})

test('the days of a month, with empty places before the first one', () => {
  const m = monthOf(TODAY, 0)
  expect(m).toHaveLength(2 + 31)
  expect(m.slice(0, 3)).toEqual([null, null, '2026-12-01'])
  expect(monthOf('2026-02-10', 6).filter(Boolean)).toHaveLength(28)
  expect(monthOf('2028-02-10', 0).at(-1)).toBe('2028-02-29')
})
test('a day counts once, also with days written by hand, and not when it was deleted', () => {
  const list = [done('2026-12-20', [['bench', 3]]), done('2026-12-21', [], { byHand: true }), done('2026-12-22', [['bench', 3]], { deleted: true }), done('2026-11-30', [['bench', 3]])]
  expect([...trainedDays(list, TODAY).keys()]).toEqual(['2026-12-20', '2026-12-21'])
})
