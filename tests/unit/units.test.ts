import { afterEach, describe, expect, test, vi } from 'vitest'
import { exercisesIn, fit } from '../../src/content/exercises'
import { ownExercise, ownPlain } from '../../src/domain/own'
import { bestOf } from '../../src/domain/progress'
import { suggest } from '../../src/domain/suggest'
import { POUND, shown, toGrams } from '../../src/domain/units'
import { warmupSets } from '../../src/domain/warmup'
import { ours, nextAfter, oneStepUp, plus, snap, typed } from '../../src/domain/weight'
import { session, set } from './helpers'

const lb = (n: number): number => Math.round(n * POUND)
const KILOS = exercisesIn('kg')
const POUNDS = exercisesIn('lb')
const bench = POUNDS.benchPress!
const curl = POUNDS.dumbbellCurl!

test('a weight is written in quarters, so an old kilo weight never looks like 132.277', () => {
  expect([20_000, 22_500, 1_250, 0, lb(135)].map((g) => shown(g, 'kg'))).toEqual([20, 22.5, 1.25, 0, 61.25])
  expect([lb(135), lb(7.5), 60_000, 0].map((g) => shown(g, 'lb'))).toEqual([135, 7.5, 132.25, 0])
})
test('what was typed is written back the same, in both units', () => {
  for (const n of [0.25, 7.5, 45, 132.5, 999.75]) for (const u of ['kg', 'lb'] as const) expect(shown(toGrams(n, u), u)).toBe(n)
  expect(toGrams(100, 'lb')).toBe(45_359)
})
describe('pounds', () => {
  test('every exercise with weights has steps that a gym in pounds has', () => {
    const steps = Object.values(POUNDS).filter((e) => e.step).map((e) => [shown(e.min, 'lb'), shown(e.step, 'lb')])
    for (const [min, step] of steps) { expect([5, 10, 20, 45, 95]).toContain(min); expect([2.5, 5, 10, 20]).toContain(step) }
    expect([shown(bench.min, 'lb'), shown(bench.step, 'lb')]).toEqual([45, 5])
    expect(POUNDS.pushUp).toMatchObject({ min: 0, step: 0 })
  })
  test('a hundred taps never leave the round numbers', () => {
    let w = curl.min
    for (let i = 1; i <= 100; i++) { w = plus(curl, w, 1); expect(w).toBe(lb(5 + 2.5 * i)) }
    for (let i = 0; i < 200; i++) w = plus(curl, w, -1)
    expect(w).toBe(curl.min)
  })
  test('all suggestions are round numbers', () => {
    expect(oneStepUp(bench, lb(135))).toBe(lb(140))
    expect(nextAfter(bench, lb(135), 10, 'veryLight')).toBe(lb(160))
    expect(nextAfter(bench, lb(135), 10, 'heavy')).toBe(lb(120))
    expect(warmupSets(bench, lb(135), 'first')).toEqual([lb(55), lb(110)])
    for (let n = 45; n < 400; n += 5) expect(snap(bench, lb(n) + 700)).toBe(lb(n))
  })
  test('what was typed stays, unless it is lighter than the lightest', () => {
    expect(typed(bench, 137.5)).toBe(lb(137.5))
    expect(typed(bench, 20)).toBe(bench.min)
    expect(typed(KILOS.benchPress!, 61.3)).toBe(61_250)
  })
  test('the estimated maximum is a whole number of pounds', () =>
    expect(bestOf(bench, [session('2026-12-01', { weight: lb(100), count: 5, at: 0 })])?.estimate).toBe(lb(117)))
})
describe('someone who changed the unit', () => {
  test('an old kilo weight becomes the nearest one of a gym in pounds, and the other way round', () => {
    expect(ours(bench, 60_000)).toBe(lb(130))
    expect(ours(KILOS.benchPress!, lb(135))).toBe(60_000)
    expect(ours(KILOS.benchPress!, 61_250)).toBe(61_250)
    expect(plus(bench, 60_000, 1)).toBe(lb(135))
  })
  test('the next suggestion can be loaded', () => {
    expect(suggest(bench, [session('2026-12-20', set(60, 9), set(60, 9))], '2026-12-22')).toMatchObject({ weight: lb(130), why: 'same' })
    expect(suggest(bench, [session('2026-12-20', set(60, 12), set(60, 12), set(60, 12))], '2026-12-22')).toMatchObject({ weight: lb(135), why: 'up' })
  })
  test('own exercises follow too, wherever they were made', () => {
    expect(fit(ownExercise('o', 'x', KILOS.seatedRow!), POUNDS)).toMatchObject({ min: lb(10), step: lb(10) })
    expect(fit(ownExercise('o', 'x', POUNDS.seatedRow!), KILOS)).toMatchObject({ min: 5000, step: 5000 })
    expect(fit(ownPlain('o', 'x', 'chest', 'weight'), POUNDS)).toMatchObject({ min: lb(5), step: lb(5) })
    expect(fit(ownPlain('o', 'x', 'chest', 'body'), POUNDS)).toMatchObject({ min: 0, step: 0 })
  })
})
describe('the choices of this phone', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules() })
  const load = async (kept: string | null) => {
    vi.resetModules()
    vi.stubGlobal('localStorage', { getItem: () => kept })
    return (await import('../../src/platform/choices')).choices
  }
  const usual = { language: 'ar', unit: 'kg', digits: '123' }
  test('Arabic, kilos and 123 until something else is chosen', async () => expect(await load(null)).toEqual(usual))
  test('what was chosen', async () => expect(await load('{"language":"en","unit":"lb"}')).toEqual({ language: 'en', unit: 'lb', digits: '123' }))
  test('anything strange is ignored', async () => {
    expect(await load('{"language":"fr","unit":3}')).toEqual(usual)
    expect(await load('no')).toEqual(usual)
    expect(await load('null')).toEqual(usual)
  })
})
