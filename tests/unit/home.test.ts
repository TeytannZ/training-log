import { describe, expect, test } from 'vitest'
import { EXERCISES, SLOTS } from '../../src/content/exercises'
import { home, logByHand, musclesOf, replaceInPlan, startToday, type AppData } from '../../src/domain/home'
import { buildPlan, groupsOfKey, type Person } from '../../src/domain/plans'
import { finish, finishSet } from '../../src/domain/session'
import type { Workout } from '../../src/domain/types'

const person: Person = { experience: 2, slow: false, place: 'gym', missing: [], learned: [] }
const plan = buildPlan('upperLower', person, EXERCISES, SLOTS, 0, 'p')
const at = (day: string, hour = 18): number => new Date(`${day}T${String(hour).padStart(2, '0')}:00:00`).getTime()
const NOW = at('2026-12-23')
const data = (...workouts: Workout[]): AppData => ({ person, plan, workouts, choice: null, firstWeekday: 0 })
const byHand = (day: string, key: string): Workout => logByHand(`${day}-${key}`, day, key, at(day))

describe('what the first screen shows', () => {
  test('nothing done yet: the first workout, with its exercises', () => {
    const h = home(data(), EXERCISES, NOW)
    expect(h.mode).toBe('new')
    expect(h.key).toBe('upper')
    expect(h.items).toEqual(plan.workouts[0]!.items)
  })
  test('a workout that is still open comes before everything else', () => {
    const w = startToday(data(), EXERCISES, NOW, 'a')
    const h = home(data(w), EXERCISES, NOW + 60_000)
    expect(h.mode).toBe('active')
    expect(h.active?.id).toBe('a')
  })
  test('a workout with one set counts, one without sets never happened', () => {
    const open = startToday(data(), EXERCISES, NOW, 'a')
    expect(home(data(finish(open, NOW)), EXERCISES, NOW).mode).toBe('new')
    const one = finish(finishSet(open, EXERCISES, NOW), NOW)
    const h = home(data(one), EXERCISES, NOW)
    expect(h.mode).toBe('done')
    expect(h.left.length).toBeGreaterThan(0)
  })
  test('a workout past midnight belongs to the day it began', () => {
    const open = startToday(data(), EXERCISES, at('2026-12-22', 23), 'a')
    const w = finish(finishSet(open, EXERCISES, at('2026-12-23', 0) + 60_000), at('2026-12-23', 0) + 120_000)
    const h = home(data(w), EXERCISES, NOW)
    expect(h.mode).toBe('go')
    expect(h.now.gap).toBe(1)
  })
  test('a logged day has no sets but still moves the plan', () => {
    const h = home(data(byHand('2026-12-22', 'upper')), EXERCISES, NOW)
    expect(h.key).toBe('lower')
    expect(h.now.done).toBe(1)
  })
  test('the choice of today wins, and is forgotten tomorrow', () => {
    const d = { ...data(byHand('2026-12-22', 'upper')), choice: { day: '2026-12-23', key: 'upper', lighter: true } }
    const h = home(d, EXERCISES, NOW)
    expect(h.key).toBe('upper')
    expect(h.items[0]!.sets).toBe(2)
    expect(h.sameAsYesterday).toBe(true)
    expect(home(d, EXERCISES, at('2026-12-24')).key).toBe('lower')
  })
  test('resting by choice, and training anyway on a rest day', () => {
    const rest = data(byHand('2026-12-22', 'full'))
    const full = { ...rest, plan: buildPlan('full3', person, EXERCISES, SLOTS, 0, 'p') }
    expect(home(full, EXERCISES, NOW).mode).toBe('rest')
    expect(home({ ...full, choice: { day: '2026-12-23', anyway: true } }, EXERCISES, NOW).mode).toBe('go')
    expect(home({ ...data(), choice: { day: '2026-12-23', resting: true } }, EXERCISES, NOW).mode).toBe('lazy')
  })
  test('nothing starts a second workout on the same day', () => {
    const d = { ...data(byHand('2026-12-23', 'upper')), choice: { day: '2026-12-23', anyway: true } }
    expect(home(d, EXERCISES, NOW).mode).toBe('done')
    expect(home(d, EXERCISES, NOW).next).toEqual({ key: 'lower', inDays: 1 })
  })
  test('a machine marked missing after the plan was made is replaced in every workout', () => {
    const next = replaceInPlan(plan, 'benchPress', 'dumbbellBench', 5)
    const all = next.workouts.flatMap((w) => w.items.map((i) => i.exercise))
    expect(all).toContain('dumbbellBench')
    expect(all).not.toContain('benchPress')
    expect(next.changed).toBe(5)
    const twice = replaceInPlan(plan, 'benchPress', 'seatedRow', 5).workouts[0]!.items.map((i) => i.exercise)
    expect(twice.filter((x) => x === 'seatedRow')).toHaveLength(1)
  })
})

test('starting uses what was lifted before', () => {
  const first = startToday(data(), EXERCISES, at('2026-12-16'), 'a')
  const lifted = finishSet({ ...first, items: first.items.map((i) => ({ ...i, weight: 60_000 })) }, EXERCISES, at('2026-12-16'))
  const again = startToday({ ...data(finish(lifted, at('2026-12-16'))), choice: { day: '2026-12-23', key: 'upper' } }, EXERCISES, NOW, 'b')
  expect(again.items[0]!.weight).toBe(60_000)
})
test('muscles of several exercises: each once, in its strongest place', () => {
  const [most, helps, steady] = musclesOf(['benchPress', 'inclineBench'], EXERCISES)
  expect(most).toEqual(['chest', 'upperChest'])
  expect(helps).toEqual(['triceps', 'frontDelt'])
  expect(steady).toEqual(['shoulderBlade', 'biceps', 'forearm'])
})
test('every kind of workout has muscles, even without its exercises', () => {
  expect(groupsOfKey('full')).toEqual(['legs', 'push', 'pull'])
  expect(groupsOfKey('pull')).toEqual(['pull'])
  expect(groupsOfKey('something old')).toEqual(['push', 'pull', 'legs'])
})
