import { describe, expect, test } from 'vitest'
import { EXERCISES, SLOTS } from '../../src/content/exercises'
import { hasWeight } from '../../src/domain/weight'
import { TEMPLATES } from '../../src/domain/plans'
import { MOVES } from '../../src/stage/moves/index.js'
import { MUS } from '../../src/stage/muscles.js'
import { ago, clock, date, during, gained, reps, sets, setsDone, soon, times, weight } from '../../src/i18n/ar/numbers'
import { EXERCISE_WORDS, MUSCLE_NAMES, WORKOUT_NAMES } from '../../src/i18n/ar/names'

describe('Arabic numbers', () => {
  test.each([[1, 'تكرار واحد'], [2, 'تكراران'], [3, '3 تكرارات'], [10, '10 تكرارات'], [11, '11 تكراراً'], [0, '0 تكرار'], [100, '100 تكرار'], [103, '103 تكرارات']])('%i repetitions', (n, t) => expect(reps(n)).toBe(t))
  test.each([[1, 'مجموعة واحدة'], [2, 'مجموعتان'], [3, '3 مجموعات'], [12, '12 مجموعة']])('%i sets', (n, t) => expect(sets(n)).toBe(t))
  test.each([[0, 'اليوم'], [1, 'أمس'], [2, 'قبل يومين'], [6, 'قبل 6 أيام'], [12, 'قبل 12 يوماً'], [15, 'قبل أسبوعين'], [25, 'قبل 3 أسابيع'], [40, 'قبل شهر تقريباً'], [90, 'قبل شهرين أو أكثر']])('%i days ago', (n, t) => expect(ago(n)).toBe(t))
  test.each([[0, 'اليوم'], [1, 'غداً'], [2, 'بعد غد']])('in %i days', (n, t) => expect(soon(n)).toBe(t))
  test('weights have no useless zeros', () => {
    expect([20_000, 22_500, 1_250, 0].map((g) => weight(g))).toEqual(['20', '22.5', '1.25', '0'])
  })
  test('the clock', () => expect([150, 60, 9, 0, 3599].map((s) => clock(s))).toEqual(['2:30', '1:00', '0:09', '0:00', '59:59']))
  test('a date with its day', () => expect(date('2026-12-23')).toEqual({ weekday: 'الأربعاء', day: 23, month: 'ديسمبر' }))
  test('what was done, in one line. The same number is said once', () => {
    const s = (w: number, c: number) => ({ weight: w * 1000, count: c, at: 0 })
    expect(setsDone([s(20, 10), s(20, 10)], 'weight')).toBe('مجموعتان، 10 تكرارات، 20 كيلو')
    expect(setsDone([s(20, 10), s(25, 8)], 'weight')).toBe('مجموعتان، 10 ثم 8، 25 كيلو')
    expect(setsDone([s(0, 12)], 'body')).toBe('مجموعة واحدة، 12 تكراراً')
  })
  test.each([[1, 'يوم واحد'], [2, 'يومين'], [5, '5 أيام'], [7, 'أسبوع'], [16, 'أسبوعين'], [37, '5 أسابيع'], [61, 'شهرين'], [100, '3 أشهر'], [334, '11 شهراً'], [365, 'سنة']])('during %i days', (n, t) => expect(during(n)).toBe(t))
  test('what was gained', () => {
    expect([1, 2, 3, 11].map((n) => gained(n, 'body'))).toEqual(['تكراراً واحداً', 'تكرارين', '3 تكرارات', '11 تكراراً'])
    expect([2, 25].map((n) => gained(n, 'timed'))).toEqual(['ثانيتين', '25 ثانية'])
  })
  test('minutes', () => expect(times(40)).toBe('40 دقيقة'))
})
test('every exercise has a name, a movement, and a sign to look for in the gym', () => {
  for (const id of Object.keys(EXERCISES)) {
    expect(EXERCISE_WORDS[id]?.name, id).toBeTruthy()
    expect(MOVES[id as keyof typeof MOVES], id).toBeTruthy()
    if (hasWeight(EXERCISES[id]!)) expect(EXERCISE_WORDS[id]?.sign, id).toBeTruthy()
    if (EXERCISES[id]!.safety === 'helper') expect(EXERCISE_WORDS[id]?.help, id).toBeTruthy()
  }
})
test('every muscle has a name and a place on the stand', () => {
  const used = new Set(Object.values(EXERCISES).flatMap((e) => [...e.most, ...e.helps, ...e.steady]))
  for (const m of used) { expect(MUSCLE_NAMES[m]).toBeTruthy(); expect(MUS[m]).toBeTruthy() }
})
test('every kind of workout has a name, and no movement points to a missing exercise', () => {
  for (const week of Object.values(TEMPLATES)) for (const k of week) if (k) expect(WORKOUT_NAMES[k]).toBeTruthy()
  for (const ids of Object.values(SLOTS)) for (const id of ids) expect(EXERCISES[id]).toBeTruthy()
})
