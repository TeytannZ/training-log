import { expect, test } from 'vitest'
import { EXERCISES } from '../../src/content/exercises'
import * as S from '../../src/domain/session'
import type { Session } from '../../src/domain/suggest'
import type { PlanItem, Workout } from '../../src/domain/types'
import { KG, session, set } from './helpers'

const T0 = new Date(2026, 11, 23, 18, 0).getTime()
const MIN = 60_000
const items: PlanItem[] = [{ exercise: 'chestMachine', sets: 2 }, { exercise: 'seatedRow', sets: 1 }]
const none = (): Session[] => []
const begin = (list = items, history: (id: string) => Session[] = none): Workout => S.start({ id: 'w', key: 'upper', items: list, all: EXERCISES, history, now: T0 })
const done = (w: Workout, at = T0) => S.finishSet(w, EXERCISES, at)

test('a workout starts on the first exercise with the suggested weight', () => {
  const w = begin()
  expect(w).toMatchObject({ day: '2026-12-23', at: 0, rest: null, ended: null })
  expect(w.items[0]).toMatchObject({ weight: 5 * KG, sets: 2, log: [], goal: { why: 'first' } })
})
test('finishing a set writes it at once and starts the rest', () => {
  const w = done(begin())
  expect(w.items[0]!.log).toEqual([{ weight: 5 * KG, count: 10, at: T0 }])
  expect(w.rest).toEqual({ ends: T0 + 120_000, total: 120 })
})
test('the number of repetitions can be corrected during the rest, never below zero', () => {
  let w = done(begin())
  w = S.changeCount(w, 0, 0, -1, T0)
  expect(w.items[0]!.log[0]!.count).toBe(9)
  expect(S.changeCount(w, 0, 0, -50, T0).items[0]!.log[0]!.count).toBe(0)
})
test('after the rest comes the next set, then the next exercise', () => {
  let w = S.endRest(done(begin()), T0)
  expect([w.at, w.rest]).toEqual([0, null])
  w = S.endRest(done(w), T0)
  expect(w.at).toBe(1)
})
test('the last set ends the workout at once, without a rest', () => {
  let w = begin()
  for (let i = 0; i < 2; i++) w = S.endRest(done(w), T0)
  w = done(w, T0 + 40 * MIN)
  expect(w).toMatchObject({ ended: T0 + 40 * MIN, rest: null })
})
test('undo takes back the last set, also when it ended the workout', () => {
  let w = begin()
  expect(S.undo(done(w), T0).items[0]!.log).toEqual([])
  for (let i = 0; i < 2; i++) w = S.endRest(done(w), T0)
  w = S.undo(done(w), T0)
  expect(w).toMatchObject({ ended: null, at: 1, rest: null })
  expect(w.items[1]!.log).toEqual([])
})
test('the answer changes the next set and says why', () => {
  const w = S.answer(done(begin()), EXERCISES, 'light', T0)
  expect(w.items[0]).toMatchObject({ weight: 10 * KG, goal: { weight: 10 * KG, why: 'felt' } })
  expect(w.items[0]!.log[0]!.feel).toBe('light')
})
test('changing the answer starts again from the weight that was lifted', () => {
  const w = S.answer(S.answer(done(begin()), EXERCISES, 'veryLight', T0), EXERCISES, 'right', T0)
  expect(w.items[0]!.weight).toBe(5 * KG)
})
test('busy: the next exercise first, then back', () => {
  let w = S.later(begin(), T0)
  expect(w.items.map((i) => i.exercise)).toEqual(['seatedRow', 'chestMachine'])
  w = S.endRest(done(w), T0)
  expect(w.items[w.at]!.exercise).toBe('chestMachine')
})
test('skipping leaves it out and goes on, and skipping the last one ends', () => {
  let w = S.skip(begin(), T0)
  expect([w.at, w.items[0]!.skipped]).toEqual([1, true])
  w = done(w)
  expect(w.ended).toBe(T0)
  expect(S.unfinished(w)).toEqual([{ exercise: 'chestMachine', sets: 2 }])
})
test('a workout without a single set is not counted', () => {
  expect(S.counts(S.finish(begin(), T0))).toBe(false)
  expect(S.counts(S.finish(done(begin()), T0))).toBe(true)
})
test('ending early keeps the sets and remembers what is left', () => {
  const w = S.finish(done(begin()), T0)
  expect(w.rest).toBeNull()
  expect(S.unfinished(w)).toEqual([{ exercise: 'chestMachine', sets: 1 }, { exercise: 'seatedRow', sets: 1 }])
})
test('finishing what is left reopens the same workout, not a second one', () => {
  const w = S.reopen(S.finish(done(begin()), T0), T0)
  expect(w).toMatchObject({ id: 'w', ended: null, at: 0 })
  expect(w.items[0]!.log).toHaveLength(1)
})
test('another exercise in its place starts light and keeps nothing of the first', () => {
  const w = S.replace(begin([{ exercise: 'chestMachine', sets: 3 }], (id) => (id === 'chestMachine' ? [session('2026-12-20', set(50, 9))] : [])), 'dumbbellBench', EXERCISES, [], T0)
  expect(w.items[0]).toMatchObject({ exercise: 'dumbbellBench', weight: 5 * KG, sets: 3, goal: { why: 'first' } })
})
test('a forgotten exercise joins a finished workout and it stays finished', () => {
  const w = S.addForgotten(S.finish(done(begin()), T0), 'legCurl', 3, 20 * KG, 10, T0 + MIN)
  expect(w.items.at(-1)).toMatchObject({ exercise: 'legCurl', sets: 3 })
  expect(w.items.at(-1)!.log).toHaveLength(3)
  expect(w.ended).toBe(T0)
})
test('known weights bring warm-up sets, finished one by one', () => {
  const h = (id: string) => (id === 'chestMachine' ? [session('2026-12-20', set(50, 9))] : [])
  let w = begin(items, h)
  expect(w.items[0]!.warmups).toEqual([20 * KG, 40 * KG])
  w = S.finishWarmup(w, T0)
  expect(w.items[0]).toMatchObject({ warmups: [40 * KG], warmupsDone: 1, log: [] })
})
test('tired: one set less, but never fewer than two', () => expect(S.lighter([{ exercise: 'a', sets: 3 }, { exercise: 'b', sets: 2 }, { exercise: 'c', sets: 1 }]).map((i) => i.sets)).toEqual([2, 2, 1]))
test('30 seconds more is added to what is left, and starts from now when the time is over', () => {
  const w = done(begin())
  expect(S.moreRest(w, 30, T0).rest!.ends).toBe(T0 + 150_000)
  expect(S.moreRest(w, 30, T0 + 200_000).rest!.ends).toBe(T0 + 230_000)
})
test('a workout left open closes itself at its last set', () => {
  const w = done(begin(), T0 + 5 * MIN)
  expect(S.closeForgotten(w, T0 + 60 * MIN)).toBeNull()
  expect(S.closeForgotten(w, T0 + 5 * 60 * MIN)).toMatchObject({ ended: T0 + 5 * MIN, rest: null })
  expect(S.counts(S.closeForgotten(begin(), T0 + 5 * 60 * MIN)!)).toBe(false)
})
test('a workout over midnight stays on the day it started', () => {
  const late = new Date(2026, 11, 23, 23, 50).getTime()
  const w = done(S.start({ id: 'w', key: 'upper', items, all: EXERCISES, history: none, now: late }), late + 30 * MIN)
  expect(w.day).toBe('2026-12-23')
})
test('nothing changes the record it was given', () => {
  const w = begin()
  const copy = structuredClone(w)
  done(w); S.skip(w, T0); S.later(w, T0); S.finish(w, T0)
  expect(w).toEqual(copy)
})
test('the history of an exercise comes only from real sets', () => {
  const w = S.finish(done(begin()), T0)
  expect(S.sessionsOf('chestMachine', [w])).toEqual([{ day: '2026-12-23', planned: 2, sets: w.items[0]!.log }])
  expect(S.sessionsOf('seatedRow', [w])).toEqual([])
  expect(S.sessionsOf('chestMachine', [{ ...w, deleted: true }])).toEqual([])
})
test('one more set can be added, also to an exercise that was complete', () => {
  const w = S.endRest(done(done(begin())), T0)
  expect(w.at).toBe(1)
  expect(S.addSet({ ...w, at: 0 }, T0).items[0]!.sets).toBe(3)
})
test('going back from the finish screen: last set, skipped exercise, or ended early', () => {
  let w = begin()
  for (let i = 0; i < 2; i++) w = S.endRest(done(w), T0)
  const last = S.resume(done(w), T0)
  expect(last).toMatchObject({ ended: null, at: 1 })
  expect(last.items[1]!.log).toEqual([])
  const skipped = S.resume(S.skip(w, T0), T0)
  expect(skipped).toMatchObject({ ended: null, at: 1 })
  expect(skipped.items[1]!.skipped).toBeUndefined()
  const early = S.resume(S.finish(S.endRest(done(begin()), T0), T0), T0)
  expect(early.ended).toBeNull()
  expect(early.items[0]!.log).toHaveLength(1)
})
test('correcting the repetitions after the answer also corrects the next weight', () => {
  const heavyStart = { ...begin(), items: begin().items.map((i) => ({ ...i, weight: 50 * KG })) }
  const w = S.answer(done(heavyStart), EXERCISES, 'right', T0)
  expect(w.items[0]!.weight).toBe(50 * KG)
  const fixed = S.correctLast(w, EXERCISES, -5, T0)
  expect(fixed.items[0]!.log[0]!.count).toBe(5)
  expect(fixed.items[0]!.weight).toBe(45 * KG)
})
test('a forgotten exercise that was planned fills its own place, so nothing is left of it', () => {
  const w = S.finish(S.endRest(done(begin()), T0), T0)
  const added = S.addForgotten(w, 'seatedRow', 2, 20 * KG, 10, T0)
  expect(added.items).toHaveLength(2)
  expect(added.items[1]).toMatchObject({ sets: 2, exercise: 'seatedRow' })
  expect(S.unfinished(added).map((i) => i.exercise)).toEqual(['chestMachine'])
})
test('a set that was only a warm-up stops counting', () => {
  const w = S.endRest(done(begin()), T0)
  const back = S.wasWarmup(w, T0)
  expect(back.items[0]).toMatchObject({ log: [], warmupsDone: 1, warmups: [] })
  expect(S.wasWarmup(back, T0)).toBe(back)
})

test('a timed set keeps the seconds that were really held, not the goal', () => {
  const all = { ...EXERCISES }
  const w = { id: 'x', day: '2026-12-23', key: 'full', at: 0, rest: null, started: 0, ended: null, changed: 0,
    items: [{ exercise: 'plank', sets: 3, warmups: [], warmupsDone: 0, weight: 0, goal: { weight: 0, count: 20, why: 'first' as const }, log: [] }] }
  expect(S.finishSet(w, all, 5, 34).items[0]!.log[0]!.count).toBe(34)
  expect(S.finishSet(w, all, 5).items[0]!.log[0]!.count).toBe(20)
})
