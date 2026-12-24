import { expect, test } from 'vitest'
import { nextRelief } from '../../src/domain/recovery'
import { estimate } from '../../src/domain/stats'
import { warmupSets } from '../../src/domain/warmup'
import { assisted, bench, KG, pushup } from './helpers'

test('first exercise: 6 reps at about 40% and 80%', () => expect(warmupSets(bench, 60 * KG, 'first')).toEqual([25 * KG, 47.5 * KG]))
test('a later big exercise with new muscles gets one lighter set', () => expect(warmupSets(bench, 60 * KG, 'newMuscles')).toEqual([47.5 * KG]))
test('small or already warm: none', () => {
  expect(warmupSets(bench, 60 * KG, 'warm')).toEqual([])
  expect(warmupSets({ ...bench, big: false }, 60 * KG, 'newMuscles')).toEqual([])
})
test('the lightest weights are a warm-up by themselves', () => {
  expect(warmupSets(bench, 20 * KG, 'first')).toEqual([])
  expect(warmupSets(bench, 37.5 * KG, 'first')).toEqual([])
})
test('no weights, no warm-up sets, also not on a helping machine', () => {
  expect(warmupSets(pushup, 0, 'first')).toEqual([])
  expect(warmupSets(assisted, 40 * KG, 'first')).toEqual([])
})

test('the estimated maximum is only for 10 reps or fewer', () => {
  expect(estimate(100 * KG, 1)).toBe(100 * KG)
  expect(estimate(60 * KG, 10)).toBe(80 * KG)
  expect(estimate(60 * KG, 11)).toBeNull()
})
test('one relief at a time, the first that was not tried', () => {
  const p = { tried: [], slow: false, firstTwoWeeks: false, days: 3 } as const
  expect(nextRelief(p)).toBe('stopEarlier')
  expect(nextRelief({ ...p, tried: ['stopEarlier'] })).toBe('fewerSets')
  expect(nextRelief({ ...p, slow: true })).toBe('moreRest')
  expect(nextRelief({ ...p, tried: ['stopEarlier', 'fewerSets', 'moreRest'] })).toBe('fewerDays')
  expect(nextRelief({ ...p, tried: ['stopEarlier', 'fewerSets', 'moreRest', 'fewerDays'] })).toBeNull()
})
test('in the first two weeks only the gentle ones', () => {
  expect(nextRelief({ tried: [], slow: true, firstTwoWeeks: true, days: 3 })).toBe('stopEarlier')
  expect(nextRelief({ tried: ['stopEarlier', 'fewerSets'], slow: true, firstTwoWeeks: true, days: 3 })).toBeNull()
})
test('someone who trains once a week is never told to train less', () =>
  expect(nextRelief({ tried: ['stopEarlier', 'fewerSets', 'moreRest'], slow: false, firstTwoWeeks: false, days: 1 })).toBeNull())
