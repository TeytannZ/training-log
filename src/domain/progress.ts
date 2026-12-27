// Are they getting stronger? Reasons and limits: TRAINING, section 13.
import { PARTS, type Part } from './bodyParts'
import { addDays, daysBetween, weekday } from './days'
import type { Catalogue } from './plans'
import { counts } from './session'
import { estimate } from './stats'
import { foundOn, inOrder, weightOf, type Session } from './suggest'
import { shown, toGrams } from './units'
import type { Day, Exercise, Grams, Muscle, Workout } from './types'
import { hasWeight } from './weight'

const YEAR = 365
/** Not done for four weeks: other exercises say more about now */
const RECENT = 28

export interface Progress {
  exercise: Exercise
  /** start: one day so far. more: more weight, or more repetitions without weights. reps: the same weight more often. same: neither */
  state: 'start' | 'more' | 'reps' | 'same'
  of: 'weight' | 'count'
  /** How much was gained, never below zero */
  by: number
  now: number
  /** From the first day of the chart to the last */
  days: number
  points: { day: Day; value: number }[]
}
const most = (s: Session, weight?: Grams): number => Math.max(...s.sets.filter((x) => weight === undefined || x.weight === weight).map((x) => x.count))

export const progressOf = (e: Exercise, history: readonly Session[], today: Day): Progress | null => {
  const weighted = hasWeight(e)
  const all = inOrder(history)
  if (all.length === 0) return null
  const found = weighted ? foundOn(e, all) : all[0]!.day
  const from = addDays(today, -YEAR)
  const days = found ? all.filter((s) => s.day >= found && s.day >= from) : []
  const used = days.length > 0 ? days : all.slice(-1)
  const value = (s: Session): number => (weighted ? weightOf(s) : most(s))
  const [first, last] = [used[0]!, used.at(-1)!]
  const gain = (value(last) - value(first)) * (e.kind === 'assisted' ? -1 : 1)
  const reps = weighted && gain === 0 ? most(last, value(last)) - most(first, value(first)) : 0
  const state = first.day === last.day ? 'start' : gain > 0 ? 'more' : reps > 0 ? 'reps' : 'same'
  return {
    exercise: e, state, of: weighted ? 'weight' : 'count', by: state === 'more' ? gain : state === 'reps' ? reps : 0, now: value(last),
    days: daysBetween(first.day, last.day), points: used.map((s) => ({ day: s.day, value: value(s) })),
  }
}

/** The one to show first: still trained, went up, big, and then by how much of its weight */
export const headline = (all: readonly Progress[], today: Day): Progress | undefined => {
  const rank = (p: Progress): number[] => [
    daysBetween(p.points.at(-1)!.day, today) < RECENT ? 1 : 0, ['start', 'same', 'reps', 'more'].indexOf(p.state),
    p.of === 'weight' ? 1 : 0, p.exercise.big ? 1 : 0, p.by / (p.points[0]!.value || 1), p.points.length,
  ]
  return all.map((p) => [rank(p), p] as const).toSorted(([a], [b]) => b.map((x, i) => x - a[i]!).find((d) => d !== 0) ?? 0)[0]?.[1]
}

export interface Best { weight: Grams; count: number; day: Day; estimate: Grams | null }
export const bestOf = (e: Exercise, history: readonly Session[]): Best | null => {
  const sign = e.kind === 'assisted' ? -1 : 1
  let best: Best | null = null
  let top: Grams | null = null
  for (const s of inOrder(history)) for (const x of s.sets) {
    if (x.count < 1) continue
    if (!best || (x.weight - best.weight) * sign > 0 || (x.weight === best.weight && x.count > best.count)) best = { weight: x.weight, count: x.count, day: s.day, estimate: null }
    const one = e.kind === 'weight' ? estimate(x.weight, x.count) : null
    if (one !== null && one > (top ?? 0)) top = one
  }
  // Whole kilos or pounds: the formula is not finer than that
  return best && { ...best, estimate: top === null ? null : toGrams(Math.round(shown(top, e.unit ?? 'kg')), e.unit ?? 'kg') }
}

export interface PartSets { sets: number; muscles: [Muscle, number][] }
export interface Week { weeks: number; parts: Record<Part, PartSets> }
/** Sets in a usual week, from the last four weeks or since the beginning. One if the muscle works most, half if it helps */
export const setsAWeek = (workouts: readonly Workout[], all: Catalogue, today: Day): Week => {
  const done = workouts.filter((w) => counts(w) && w.day <= today && w.items.some((i) => i.log.length > 0))
  const first = done.reduce<Day | null>((a, w) => (a === null || w.day < a ? w.day : a), null)
  const weeks = first === null ? 0 : Math.min(4, Math.floor(daysBetween(first, today) / 7) + 1)
  const items = done.filter((w) => daysBetween(w.day, today) < weeks * 7).flatMap((w) => w.items.flatMap((i) => (all[i.exercise] ? [[all[i.exercise]!, i.log.length] as const] : [])))
  const sum = (has: (list: readonly Muscle[]) => boolean): number =>
    items.reduce((n, [e, sets]) => n + (has(e.most) ? sets : has(e.helps) ? sets / 2 : 0), 0) / (weeks || 1)
  const part = (muscles: readonly Muscle[]): PartSets => ({
    sets: sum((list) => muscles.some((m) => list.includes(m))),
    muscles: muscles.map((m): [Muscle, number] => [m, sum((list) => list.includes(m))]).filter(([, n]) => n > 0).toSorted((a, b) => b[1] - a[1]),
  })
  return { weeks, parts: Object.fromEntries(Object.entries(PARTS).map(([k, m]) => [k, part(m)])) as Record<Part, PartSets> }
}

/** null: an empty place before the first day */
export const monthOf = (day: Day, firstWeekday: number): (Day | null)[] => {
  const first = `${day.slice(0, 8)}01`
  const days = Array.from({ length: 31 }, (_, i) => addDays(first, i)).filter((d) => d.slice(0, 7) === day.slice(0, 7))
  return [...Array.from({ length: (weekday(first) - firstWeekday + 7) % 7 }, () => null), ...days]
}
/** The finished workouts of this month, by day */
export const trainedDays = (workouts: readonly Workout[], day: Day): Map<Day, Workout> =>
  new Map(workouts.filter((w) => w.ended !== null && counts(w) && w.day.slice(0, 7) === day.slice(0, 7)).toSorted((a, b) => a.day.localeCompare(b.day)).map((w) => [w.day, w]))
