import { describe, expect, test } from 'vitest'
import { EXERCISES } from '../../src/content/exercises'
import { merge, pack, read, type Everything } from '../../src/domain/backup'
import { ownPlain } from '../../src/domain/own'
import type { Settings } from '../../src/domain/records'
import { finishSet } from '../../src/domain/session'
import { table } from '../../src/domain/table'
import type { Plan, Workout } from '../../src/domain/types'
import { begin } from './make'

const NOW = new Date(2026, 11, 23, 18).getTime()
const plan: Plan = { id: 'p1', template: 'full3', week: ['full', null, 'full', null, 'full', null, null], workouts: [{ key: 'full', items: [{ exercise: 'legPress', sets: 3 }] }], changed: 5 }
const me: Settings = { key: 'me', person: { experience: 1, slow: false, place: 'gym', missing: ['squat'], learned: [] }, plan: 'p1', choice: null, firstWeekday: 6, offerLesson: true, notes: { legPress: 'المقعد 4' }, answers: { a: 'right' }, seen: ['squat'], changed: 5 }
const workout = (id: string, changed = 10, more: Partial<Workout> = {}): Workout => ({ ...finishSet(begin(['legPress'], NOW), EXERCISES, NOW), id, ended: NOW, rest: null, changed, ...more })
const own = { id: 'own-1', exercise: ownPlain('own-1', 'تمريني', 'abs', 'timed'), changed: 3 }
const phone: Everything = { settings: me, plans: [plan], workouts: [workout('a'), workout('b')], own: [own] }
const nobody: Everything = { settings: null, plans: [], workouts: [], own: [] }
const back = (text: string) => read(text, EXERCISES)
const again = (e: Everything): Everything => { const r = back(pack(e, NOW)); if ('problem' in r) throw new Error(r.problem); return r.data }

describe('a file and back', () => {
  test('nothing is lost and nothing is changed', () => expect(again(phone)).toEqual({ ...phone, settings: { ...me, backedUp: NOW } }))
  test('the file says what it is and when it was made', () => expect(back(pack(phone, NOW))).toMatchObject({ made: NOW }))
  test('deleted workouts stay out of it', () => expect(again({ ...phone, workouts: [workout('a'), workout('x', 9, { deleted: true })] }).workouts.map((w) => w.id)).toEqual(['a']))
  test('an open workout is closed in the file, and one without sets is left out', () => {
    const open = workout('open', 10, { ended: null, rest: { ends: NOW + 5, total: 90 } })
    const empty = { ...begin(['legPress'], NOW), id: 'empty' }
    const got = again({ ...phone, workouts: [open, empty] }).workouts
    expect(got).toHaveLength(1)
    expect(got[0]).toMatchObject({ id: 'open', ended: NOW, rest: null })
  })
})
describe('a file is checked completely before anything is written', () => {
  const change = (how: (x: any) => void): string => { const x = JSON.parse(pack(phone, NOW)); how(x); return JSON.stringify(x) }
  test('not our file', () => {
    for (const text of ['', 'hello', '{}', '[]', 'null', '{"app":"other"}']) expect(back(text), text).toEqual({ problem: 'notOurs' })
  })
  test('cut in the middle', () => expect(back(pack(phone, NOW).slice(0, -40))).toEqual({ problem: 'broken' }))
  test('from a newer app', () => {
    expect(back(change((x) => { x.format = 2 }))).toEqual({ problem: 'newer' })
    expect(back(change((x) => { x.workouts[0].items[0].exercise = 'notYet' }))).toEqual({ problem: 'newer' })
  })
  test.each<[string, (x: any) => void]>([
    ['a weight that is text', (x) => { x.workouts[0].items[0].log[0].weight = '60' }],
    ['a weight below zero', (x) => { x.workouts[0].items[0].log[0].weight = -1 }],
    ['a day that does not exist', (x) => { x.workouts[0].day = '2026-02-31' }],
    ['no items', (x) => { delete x.workouts[0].items }],
    ['the screen after the last exercise', (x) => { x.workouts[0].at = 7 }],
    ['a week of six days', (x) => { x.plans[0].week.pop() }],
    ['a day with an unknown workout', (x) => { x.plans[0].week[0] = 'zzz' }],
    ['a schedule that is not there', (x) => { x.settings.plan = 'p9' }],
    ['the same workout twice', (x) => { x.workouts[1].id = x.workouts[0].id }],
    ['a strange kind of own exercise', (x) => { x.own[0].exercise.kind = 'magic' }],
    ['an own exercise that takes the place of ours', (x) => { x.own[0].id = x.own[0].exercise.id = 'squat' }],
    ['a missing list', (x) => { x.plans = null }],
  ])('%s', (_, how) => expect(back(change(how))).toEqual({ problem: 'broken' }))
  test('the biggest things a person can type still come back', () => {
    const big = workout('big')
    const w = { ...big, items: big.items.map((i) => ({ ...i, weight: 9_999_990, log: i.log.map((s) => ({ ...s, weight: 9_999_990, count: 99_999_999 })) })) }
    const e = { ...phone, workouts: [w], settings: { ...me, backedUp: NOW, notes: { legPress: 'ا'.repeat(500) } } }
    expect(again(e)).toEqual(e)
  })
  test('unknown extra words are dropped, not kept', () => {
    const r = back(change((x) => { x.workouts[0].evil = '<script>'; x.settings['__proto__x'] = 1 }))
    expect(JSON.stringify(r)).not.toMatch(/evil|__proto__x/)
  })
})
describe('adding a file to a phone', () => {
  test('a new phone gets everything', () => {
    const m = merge(nobody, phone, NOW)
    expect(m).toMatchObject({ settings: me, plans: [plan], own: [own], fresh: 2 })
    expect(m.workouts).toHaveLength(2)
  })
  test('the same file twice changes nothing', () => expect(merge(phone, phone, NOW)).toEqual({ settings: null, plans: [], workouts: [], own: [], fresh: 0 }))
  test('the later correction of a workout wins, on both sides', () => {
    expect(merge(phone, { ...phone, workouts: [workout('a', 99)] }, NOW).workouts.map((w) => w.changed)).toEqual([99])
    expect(merge(phone, { ...phone, workouts: [workout('a', 1)] }, NOW).workouts).toEqual([])
  })
  test('a workout that was deleted here comes back, because that is why people keep a copy', () => {
    const m = merge({ ...phone, workouts: [workout('a', 50, { deleted: true })] }, phone, NOW)
    expect(m.workouts.find((w) => w.id === 'a')).toEqual(workout('a', NOW))
    expect(m.fresh).toBe(2)
  })
  test('a phone that is in use keeps its own schedule and settings, and gets the notes it does not have', () => {
    const mine: Settings = { ...me, plan: 'p2', firstWeekday: 0, notes: { squat: 'واسع' }, answers: { a: 'wrong' }, seen: [], changed: 50 }
    const m = merge({ settings: mine, plans: [{ ...plan, id: 'p2' }], workouts: [workout('z')], own: [] }, phone, NOW)
    expect(m.settings).toEqual({ ...mine, notes: { legPress: 'المقعد 4', squat: 'واسع' }, seen: ['squat'], changed: NOW })
    expect(m.plans.map((p) => p.id)).toEqual(['p1'])
  })
  test('a phone where nobody trained yet takes the old schedule and settings', () => {
    const just: Settings = { ...me, plan: 'p2', changed: 999 }
    expect(merge({ settings: just, plans: [{ ...plan, id: 'p2' }], workouts: [], own: [] }, phone, NOW).settings).toEqual({ ...me, changed: NOW })
  })
})
test('the table: one line for each set, and a name can never become a formula', () => {
  const w = workout('a')
  const text = table([{ ...w, items: [{ ...w.items[0]!, exercise: 'own-1', log: [{ weight: 62_500, count: 8, at: NOW }] }] }],
    { ['own-1']: { ...own.exercise, kind: 'weight' } }, { head: ['اليوم', 'التمرين', 'الحركة', 'المجموعة', 'كيلو', 'تكرارات', 'ثوانٍ'], exercise: () => '=1+1,"x"', workout: () => 'كامل' })
  expect(text.startsWith('\uFEFFاليوم,')).toBe(true)
  expect(text.split('\r\n')[1]).toBe(`2026-12-23,كامل,"'=1+1,""x""",1,62.5,8,`)
})
