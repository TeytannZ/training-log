// Which workout comes now? It never depends on the weekday, only on what was really done.
// The rules and their evidence: SPEC section 6, TRAINING sections 10 and 12.
import { addDays, daysBetween, weekOf } from './days'
import { LONG_BREAK } from './suggest'
import type { Day, Muscle } from './types'

export type Group = 'push' | 'pull' | 'legs'
const GROUP: Record<Muscle, Group> = {
  chest: 'push', upperChest: 'push', serratus: 'push', frontDelt: 'push', sideDelt: 'push', triceps: 'push',
  lats: 'pull', midBack: 'pull', traps: 'pull', rearDelt: 'pull', shoulderBlade: 'pull', biceps: 'pull', forearm: 'pull',
  quads: 'legs', hamstrings: 'legs', glutes: 'legs', innerThigh: 'legs', calves: 'legs', lowerBack: 'legs',
  abs: 'legs', obliques: 'legs',
}
export const groupsOf = (muscles: Iterable<Muscle>): Group[] => [...new Set([...muscles].map((m) => GROUP[m]))]

/** A finished workout */
export interface Past { day: Day; key: string; groups: readonly Group[] }
export interface Scheme {
  /** Seven days from the first day of the week. null is rest */
  week: readonly (string | null)[]
  workouts: readonly { key: string; groups: readonly Group[] }[]
}
export type State = 'new' | 'go' | 'late' | 'back' | 'full' | 'rest' | 'done'
export interface Now {
  state: State
  /** The workout to offer */
  key: string
  /** Days trained this week, and how many are planned */
  done: number
  goal: number
  /** Days since the last workout, and which it was */
  gap: number | null
  last: string | null
  /** Suggest about 10% less */
  light: boolean
  /** Days until the next workout makes sense. 0 is today */
  nextIn: number
}

const LATE = 5
const share = (a: readonly Group[], b: readonly Group[]): boolean => a.some((x) => b.includes(x))

export const whatNow = (plan: Scheme, all: readonly Past[], today: Day, firstWeekday: number): Now => {
  const past = all.map((p) => ({ ...p, ago: daysBetween(p.day, today) })).filter((p) => p.ago >= 0).toSorted((a, b) => b.ago - a.ago)
  const known = new Set(plan.workouts.map((w) => w.key))
  // Days since this workout. Never done: the same muscles in workouts of an earlier plan
  const rested = (w: Scheme['workouts'][number]): number =>
    past.findLast((p) => p.key === w.key)?.ago ?? past.findLast((p) => !known.has(p.key) && share(p.groups, w.groups))?.ago ?? Infinity
  // The later one wins a tie on the same day only by plan order
  // A schedule made by hand can still be empty
  const next = plan.workouts.reduce<Scheme['workouts'][number]>((a, b) => (a.key === '' || rested(b) > rested(a) ? b : a), { key: '', groups: [] })
  const last = past.at(-1)
  const thisWeek = weekOf(today, firstWeekday)[0]!
  const done = new Set(past.filter((p) => p.day >= thisWeek).map((p) => p.day)).size
  const goal = plan.week.filter((x) => x !== null).length
  // The same muscles get one free day
  const clear = Math.max(0, ...past.filter((p) => share(p.groups, next.groups)).map((p) => 2 - p.ago))
  const gap = last ? last.ago : null
  const state: State = gap === null ? 'new'
    : gap === 0 ? 'done'
    : gap >= LONG_BREAK ? 'back'
    : clear > 0 ? 'rest'
    : done >= goal ? 'full'
    : gap >= LATE ? 'late' : 'go'
  return { state, key: next.key, done, goal, gap, last: last?.key ?? null, light: state === 'back', nextIn: Math.max(clear, gap === 0 ? 1 : 0) }
}

export interface WeekDay { day: Day; state: 'done' | 'none' | 'next' | 'rest'; key: string | null }

/** This week: what was done, and what probably comes. A day without training stays empty, never red */
export const expectedWeek = (plan: Scheme, all: readonly Past[], today: Day, firstWeekday: number): WeekDay[] => {
  const past = all.filter((p) => p.day <= today)
  const days = weekOf(today, firstWeekday)
  const goal = plan.week.filter((x) => x !== null).length
  return days.map((day, i): WeekDay => {
    const did = past.find((p) => p.day === day)
    if (did && day <= today) return { day, state: 'done', key: did.key }
    if (day < today) return { day, state: 'none', key: null }
    const now = whatNow(plan, past, day, firstWeekday)
    const trained = (ago: number): boolean => past.some((p) => p.day === addDays(day, -ago))
    const third = day > today && goal < 5 && trained(1) && trained(2)
    const wanted = plan.week[i] !== null || day === today || now.done + (6 - i) < goal
    if (third || !wanted || now.state === 'rest' || now.state === 'full') return { day, state: 'rest', key: null }
    past.push({ day, key: now.key, groups: plan.workouts.find((w) => w.key === now.key)!.groups })
    return { day, state: 'next', key: now.key }
  })
}

/** Five weeks: this one and the four before */
export const LOG_WEEKS = 5
/** Can a forgotten workout be written on this day? One a day, never in the future */
export const canLog = (past: readonly Pick<Past, 'day'>[], day: Day, today: Day, firstWeekday: number): boolean =>
  day <= today && day >= addDays(weekOf(today, firstWeekday)[0]!, -7 * (LOG_WEEKS - 1)) && !past.some((p) => p.day === day)
