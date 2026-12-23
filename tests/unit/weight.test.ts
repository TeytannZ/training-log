import { expect, test } from 'vitest'
import { bigJump, nextAfter, snap } from '../../src/domain/weight'
import { assisted, bench, KG } from './helpers'

const next = (kg: number, count: number, feel: Parameters<typeof nextAfter>[3]) => nextAfter(bench, kg * KG, count, feel) / KG

test('heavy: about a tenth less', () => expect(next(60, 9, 'heavy')).toBe(55))
test('heavy: at least one step, even with a small weight', () => expect(next(22.5, 9, 'heavy')).toBe(20))
test('heavy: never below the lightest there is', () => expect(next(20, 9, 'heavy')).toBe(20))
test('right: stays', () => expect(next(60, 10, 'right')).toBe(60))
test('light: about 5% more, at least one step', () => {
  expect(next(100, 12, 'light')).toBe(105)
  expect(next(20, 12, 'light')).toBe(22.5)
})
test('very light: about 20% more, at least two steps', () => {
  expect(next(100, 12, 'veryLight')).toBe(120)
  expect(next(20, 12, 'veryLight')).toBe(25)
})
test('missing the low number means heavy, whatever the answer was', () => expect(next(60, 6, 'light')).toBe(55))
test('for a machine that helps you, light means less help', () => {
  expect(nextAfter(assisted, 30 * KG, 10, 'light')).toBe(25 * KG)
  expect(nextAfter(assisted, 30 * KG, 10, 'heavy')).toBe(35 * KG)
  expect(nextAfter(assisted, 5 * KG, 10, 'veryLight')).toBe(0)
})
test('weights always exist in the gym', () => {
  expect(snap(bench, 61 * KG)).toBe(60 * KG)
  expect(snap(bench, 3 * KG)).toBe(20 * KG)
})
test('a jump is big only when it is over a tenth and two steps or more', () => {
  expect(bigJump(bench, 60 * KG, 62.5 * KG)).toBe(false)
  expect(bigJump(bench, 60 * KG, 67.5 * KG)).toBe(true)
  expect(bigJump(bench, 20 * KG, 22.5 * KG)).toBe(false)
})
