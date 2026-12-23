import { expect, test } from 'vitest'
import { buildPlan, dayFit, minutes, tooMuch, optionsFor, substitutes, type Person } from '../../src/domain/plans'
import type { TemplateId } from '../../src/domain/types'
import { EXERCISES, SLOTS } from '../../src/content/exercises'

const person = (p: Partial<Person> = {}): Person => ({ experience: 0, slow: false, place: 'gym', missing: [], learned: [], ...p })
const ALL: TemplateId[] = ['full1', 'full2', 'full3', 'fullUpperLower', 'upperLower', 'five', 'pushPullLegs']
// training without any equipment needs more exercises first: step 4 of the spec
const PLACES = ['gym', 'dumbbells'] as const
test.todo('plans without any equipment')
const build = (t: TemplateId, p: Person) => buildPlan(t, p, EXERCISES, SLOTS, 0, 'p1')

test('day colours for a first-timer', () => expect([1, 2, 3, 4, 5, 6].map((d) => dayFit(d, 0, false))).toEqual(['possible', 'enough', 'best', 'possible', 'tooMuch', 'tooMuch']))
test('under a year', () => expect([1, 2, 3, 4, 5, 6].map((d) => dayFit(d, 1, false))).toEqual(['possible', 'enough', 'good', 'good', 'possible', 'tooMuch']))
test('over a year', () => expect([1, 2, 3, 4, 5, 6].map((d) => dayFit(d, 2, false))).toEqual(['possible', 'enough', 'good', 'good', 'possible', 'possible']))
test('one rest day is not enough for them', () => expect([1, 2, 3, 4, 5, 6].map((d) => dayFit(d, 2, true))).toEqual(['possible', 'enough', 'best', 'possible', 'tooMuch', 'tooMuch']))

test('one suggestion for every number of days', () => {
  expect([1, 2, 3, 4, 5, 6].map((d) => optionsFor(d, 1, false)[0])).toEqual(['full1', 'full2', 'full3', 'upperLower', 'five', 'pushPullLegs'])
  expect(optionsFor(3, 1, true)[0]).toBe('fullUpperLower')
})
test('a plan trains as many days as it says', () =>
  expect(ALL.map((t) => build(t, person()).week.filter(Boolean).length)).toEqual([1, 2, 3, 3, 4, 5, 6]))

test('no plan has too much for one muscle, in any place, at any level', () => {
  for (const t of ALL) for (const place of PLACES) for (const experience of [0, 1, 2] as const)
    expect([t, place, experience, tooMuch(build(t, person({ place, experience })), EXERCISES)]).toEqual([t, place, experience, []])
})
test('every gym plan also trains the back of the thigh, because squats hardly do', () => {
  for (const t of ALL) {
    const p = build(t, person())
    expect(p.workouts.some((w) => w.items.some((i) => EXERCISES[i.exercise]!.most.includes('hamstrings')))).toBe(true)
  }
})
test('no exercise twice in one workout, and no empty workout', () => {
  for (const t of ALL) for (const place of PLACES) for (const w of build(t, person({ place })).workouts) {
    expect(w.items.length).toBeGreaterThan(0)
    expect(new Set(w.items.map((i) => i.exercise)).size).toBe(w.items.length)
  }
})
test('in the first year nothing needs a helper or a teacher', () => {
  for (const experience of [0, 1] as const) for (const t of ALL) for (const w of build(t, person({ experience })).workouts) for (const i of w.items) expect(EXERCISES[i.exercise]!.safety).toBe('alone')
})
test('a lift to learn with a trainer comes only after saying it was learned, or after a year of training', () => {
  const has = (p: Person) => build('upperLower', p).workouts.some((w) => w.items.some((i) => i.exercise === 'squat'))
  expect(has(person({ experience: 1 }))).toBe(false)
  expect(has(person({ experience: 1, learned: ['squat'] }))).toBe(true)
  expect(has(person({ experience: 2 }))).toBe(true)
})
test('only exercises possible in that place, and never a missing machine', () => {
  for (const place of ['dumbbells'] as const) for (const w of build('full3', person({ place })).workouts) for (const i of w.items) expect(EXERCISES[i.exercise]!.places).toContain(place)
  const w = build('full3', person({ missing: ['chestMachine'] })).workouts[0]!
  expect(w.items.map((i) => i.exercise)).not.toContain('chestMachine')
  expect(w.items.some((i) => EXERCISES[i.exercise]!.most.includes('chest'))).toBe(true)
})
test('a workout stays around 45 minutes', () => {
  for (const t of ALL) for (const w of build(t, person({ experience: 2 })).workouts) expect(minutes(w.items, EXERCISES)).toBeLessThanOrEqual(60)
})

test('substitutes: possible here, not missing, not already in the workout, safest first for a beginner', () => {
  const s = substitutes('legPress', person(), EXERCISES, ['gobletSquat'])
  expect(s).not.toContain('gobletSquat')
  expect(substitutes('chestMachine', person(), EXERCISES, [])).toEqual(['dumbbellBench', 'pushUp'])
  expect(substitutes('chestMachine', person({ missing: ['dumbbellBench'] }), EXERCISES, [])).toEqual(['pushUp'])
  expect(substitutes('legPress', person({ experience: 1 }), EXERCISES, [])).not.toContain('squat')
})
test('every substitute exists and mainly trains a muscle the first one trained', () => {
  for (const e of Object.values(EXERCISES)) for (const id of e.instead) {
    expect(EXERCISES[id], `${e.id} -> ${id}`).toBeDefined()
    expect(EXERCISES[id]!.most.some((m) => e.most.includes(m) || e.helps.includes(m)), `${e.id} -> ${id}`).toBe(true)
  }
})
