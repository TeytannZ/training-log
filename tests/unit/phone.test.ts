import { describe, expect, test } from 'vitest'
import { EXERCISES } from '../../src/content/exercises.ts'
import { heard, remindAt, restKey } from '../../src/domain/phone.ts'
import { finishSet } from '../../src/domain/session.ts'
import { begin } from './make.ts'

const START = 1_000_000
const resting = finishSet(begin(['benchPress', 'latPulldown'], START), EXERCISES, START)
const { ends, total } = resting.rest!
describe('buttons of the notification, pressed while the app slept', () => {
  test('"skip" ends the rest', () => expect(heard(resting, { key: restKey(resting), ends, skipped: true }, START + 5000)).toMatchObject({ rest: null, changed: START + 5000 }))
  test('more time is taken over, and the clock never shows more than its full length', () => {
    expect(heard(resting, { key: restKey(resting), ends: ends + 30_000, skipped: false }, START + 5000).rest).toEqual({ ends: ends + 30_000, total: Math.max(total, (ends + 30_000 - START - 5000) / 1000) })
  })
  test('nothing pressed, nothing changed', () => expect(heard(resting, { key: restKey(resting), ends, skipped: false }, START)).toBe(resting))
  test('words about an earlier rest are ignored', () => {
    const later = finishSet({ ...resting, rest: null }, EXERCISES, START + 60_000)
    expect(restKey(later)).not.toBe(restKey(resting))
    expect(heard(later, { key: restKey(resting), ends, skipped: true }, START + 61_000)).toBe(later)
  })
  test('a rest that is already over in the app stays over', () => { const w = { ...resting, rest: null }; expect(heard(w, { key: restKey(resting), ends, skipped: true }, START)).toBe(w) })
})
describe('the reminder', () => {
  const at = (text: string): number => new Date(`${text}:00`).getTime()
  test('today at the chosen time, when a workout is due today', () => expect(remindAt(at('2026-12-23T09:00'), 0, '18:30')).toBe(at('2026-12-23T18:30')))
  test('tomorrow, when that time has passed', () => expect(remindAt(at('2026-12-23T19:00'), 0, '18:30')).toBe(at('2026-12-24T18:30')))
  test('on the day the next workout is due, also over a month’s end', () => expect(remindAt(at('2026-12-30T19:00'), 2, '18:30')).toBe(at('2027-01-01T18:30')))
})
