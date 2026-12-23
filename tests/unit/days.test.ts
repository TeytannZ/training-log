import { expect, test } from 'vitest'
import { addDays, dayOf, daysBetween, weekday, weekOf } from '../../src/domain/days'

test('a day follows the clock of the phone, not of London', () => {
  expect(dayOf(new Date(2026, 11, 23, 0, 5).getTime())).toBe('2026-12-23')
  expect(dayOf(new Date(2026, 11, 23, 23, 55).getTime())).toBe('2026-12-23')
})
test('days are counted across months, years and leap days', () => {
  expect(daysBetween('2026-12-23', '2027-01-02')).toBe(10)
  expect(daysBetween('2028-02-28', '2028-03-01')).toBe(2)
  expect(daysBetween('2026-12-23', '2026-12-20')).toBe(-3)
  expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
})
test('summer time never adds or loses a day', () => {
  // clocks change in many countries in these weeks
  expect(daysBetween('2026-03-01', '2026-05-01')).toBe(61)
  expect(addDays('2026-04-23', 2)).toBe('2026-04-25')
})
test('23 December 2026 is a Wednesday', () => expect(weekday('2026-12-23')).toBe(3))
test('the week starts on Sunday, or on the day the person chose', () => {
  expect(weekOf('2026-12-23', 0)[0]).toBe('2026-12-20')
  expect(weekOf('2026-12-23', 6)[0]).toBe('2026-12-19')
  expect(weekOf('2026-12-20', 1)).toEqual(['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20'])
})
