import { expect, test } from 'vitest'
import { addDays } from '../../src/domain/days'
import { canLog, expectedWeek, whatNow, type Past, type Scheme } from '../../src/domain/today'

const T = '2026-12-23' // Wednesday
const g = { full: ['push', 'pull', 'legs'], upper: ['push', 'pull'], lower: ['legs'], push: ['push'], pull: ['pull'], legs: ['legs'] } as const
const past = (...a: [ago: number, key: keyof typeof g][]): Past[] => a.map(([ago, key]) => ({ day: addDays(T, -ago), key, groups: g[key] }))
const scheme = (week: string): Scheme => {
  const names = { f: 'full', u: 'upper', l: 'lower', p: 'push', d: 'pull', g: 'legs' } as const
  const w = [...week].map((c) => (c === '-' ? null : names[c as keyof typeof names]))
  return { week: w, workouts: [...new Set(w.filter((x) => x !== null))].map((key) => ({ key, groups: g[key] })) }
}
const FULL3 = scheme('f-f-f--'), UL4 = scheme('ul-ul--'), ULF = scheme('f--ul--'), PPL = scheme('pdgpdg-')
const now = (s: Scheme, h: Past[], today = T) => whatNow(s, h, today, 0)

test('nothing done yet: the first workout', () => expect(now(UL4, [])).toMatchObject({ key: 'upper', state: 'new', done: 0, goal: 4 }))
test('the one done longest ago comes next', () => expect(now(UL4, past([3, 'upper'], [2, 'lower']))).toMatchObject({ key: 'upper', state: 'go', done: 2 }))
test('a skipped one comes next, even after changing the order', () => {
  expect(now(PPL, past([3, 'push'], [2, 'legs']))).toMatchObject({ key: 'pull' })
  expect(now(UL4, past([6, 'upper'], [5, 'lower'], [3, 'lower']))).toMatchObject({ key: 'upper' })
})
test('missed days: we continue where it stopped', () => expect(now(UL4, past([7, 'upper'], [6, 'lower']))).toMatchObject({ key: 'upper', state: 'late', done: 0 }))
test('the same muscles yesterday: rest, and tomorrow is the next', () => expect(now(FULL3, past([1, 'full']))).toMatchObject({ state: 'rest', nextIn: 1 }))
test('other muscles yesterday: go', () => expect(now(UL4, past([1, 'upper'], [4, 'lower']))).toMatchObject({ state: 'go', key: 'lower' }))
test('upper today and full yesterday share muscles', () => expect(now(ULF, past([1, 'full']))).toMatchObject({ state: 'rest', key: 'upper' }))
test('already trained today: finished, and the next is tomorrow or later', () => {
  expect(now(UL4, past([0, 'upper'], [2, 'lower']))).toMatchObject({ state: 'done', key: 'lower', nextIn: 1 })
  expect(now(FULL3, past([0, 'full']))).toMatchObject({ state: 'done', nextIn: 2 })
})
test('three weeks away: welcome back, lighter', () => {
  expect(now(UL4, past([21, 'upper']))).toMatchObject({ state: 'back', light: true })
  expect(now(UL4, past([20, 'upper']))).toMatchObject({ state: 'late', light: false })
})
test('more than planned is called extra', () => expect(now(scheme('f--f---'), past([3, 'full'], [2, 'full']))).toMatchObject({ state: 'full', done: 2 }))
test('the week starts on the chosen day', () => {
  const h = past([3, 'upper'], [2, 'lower']) // Sunday, Monday
  expect(whatNow(UL4, h, T, 1).done).toBe(1)
  expect(whatNow(UL4, h, T, 6).done).toBe(2)
})
test('after changing the plan, the most rested muscles come first', () => {
  expect(now(UL4, past([3, 'legs'], [1, 'push']))).toMatchObject({ key: 'lower', state: 'go' })
  expect(now(UL4, past([4, 'full']))).toMatchObject({ key: 'upper' })
})
test('two workouts on one day from two phones still count once in the week', () =>
  expect(now(UL4, past([2, 'upper'], [2, 'lower'])).done).toBe(1))
test('a workout in the future, from a wrong clock, is ignored', () =>
  expect(now(UL4, past([-3, 'upper']))).toMatchObject({ state: 'new' }))

test('a day holds one workout, never in the future, and only the last five weeks', () => {
  const h = past([2, 'lower'])
  expect(canLog(h, addDays(T, -2), T, 0)).toBe(false)
  expect(canLog(h, addDays(T, -1), T, 0)).toBe(true)
  expect(canLog(h, addDays(T, 1), T, 0)).toBe(false)
  expect(canLog(h, '2026-11-22', T, 0)).toBe(true) // Sunday, the first of five weeks
  expect(canLog(h, '2026-11-21', T, 0)).toBe(false)
})

const week = (s: Scheme, h: Past[]) => expectedWeek(s, h, T, 0).map((d) => (d.state === 'none' ? '-' : d.state === 'rest' ? '.' : `${d.state === 'done' ? '✓' : ''}${d.key}`)).join(' ')
test('the week shows what was done and what comes', () => {
  expect(week(UL4, past([3, 'upper'], [2, 'lower']))).toBe('✓upper ✓lower - upper lower . .')
  expect(week(FULL3, []).split(' ').filter((x) => x === 'full')).toHaveLength(2)
})
test('a missed start of the week moves the days, never two on one day', () =>
  expect(week(UL4, past([7, 'upper'], [6, 'lower']))).toBe('- - - upper lower . upper'))
// today itself always says the same as the Today screen, so only the days after it are planned
test('up to four days: no coming day is the third in a row', () => {
  for (const s of [FULL3, ULF, UL4]) for (const h of [[], past([1, 'lower']), past([1, 'upper'], [2, 'lower']), past([3, 'full'])]) {
    const w = expectedWeek(s, h, T, 0).map((d) => (d.key ? 'x' : '-')).join('')
    for (const i of [4, 5, 6]) expect(w.slice(i - 2, i + 1)).not.toBe('xxx')
  }
})
