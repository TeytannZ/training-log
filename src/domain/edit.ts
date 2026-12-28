// Changing a schedule by hand. Every change gives a new plan, or the same one when nothing may change.
import type { Plan, PlanItem, PlanWorkout, Time } from './types'

export const MOST_SETS = 8
export const MOST_WORKOUTS = 7
const LETTERS = 'abcdefg'

export const blank = (id: string, now: Time): Plan =>
  ({ id, template: 'own', week: ['a', null, 'a', null, 'a', null, null], workouts: [{ key: 'a', items: [] }], changed: now })

export const setDay = (plan: Plan, day: number, key: string | null, now: Time): Plan => {
  const week = plan.week.with(day, key)
  // A schedule needs at least one training day
  return week.every((k) => k === null) ? plan : { ...plan, week, template: 'own', changed: now }
}
export const addWorkout = (plan: Plan, now: Time): Plan => {
  const key = [...LETTERS].find((x) => plan.workouts.every((w) => w.key !== x))
  if (!key || plan.workouts.length >= MOST_WORKOUTS) return plan
  const free = plan.week.indexOf(null)
  const week: (string | null)[] = free < 0 ? plan.week : plan.week.with(free, key)
  return { ...plan, template: 'own', workouts: [...plan.workouts, { key, items: [] }], week, changed: now }
}
export const removeWorkout = (plan: Plan, key: string, now: Time): Plan => {
  const workouts = plan.workouts.filter((w) => w.key !== key)
  if (workouts.length === 0 || workouts.length === plan.workouts.length) return plan
  const week = plan.week.map((k): string | null => (k === key ? null : k))
  const none = !week.some(Boolean)
  return { ...plan, template: 'own', workouts, week: none ? week.with(plan.week.indexOf(key), workouts[0]!.key) : week, changed: now }
}

const workout = (plan: Plan, key: string, how: (w: PlanWorkout) => PlanWorkout, now: Time): Plan => {
  const workouts = plan.workouts.map((w) => (w.key === key ? how(w) : w))
  return workouts.every((w, i) => w === plan.workouts[i]) ? plan : { ...plan, workouts, changed: now }
}
export const rename = (plan: Plan, key: string, name: string, now: Time): Plan => workout(plan, key, ({ name: _, ...w }) => {
  const clean = name.trim().slice(0, 30)
  return clean ? { ...w, name: clean } : w
}, now)
export const addExercise = (plan: Plan, key: string, exercise: string, sets: number, now: Time): Plan =>
  workout(plan, key, (w) => (w.items.some((i) => i.exercise === exercise) ? w : { ...w, items: [...w.items, { exercise, sets }] }), now)
export const removeExercise = (plan: Plan, key: string, exercise: string, now: Time): Plan =>
  workout(plan, key, (w) => ({ ...w, items: w.items.filter((i) => i.exercise !== exercise) }), now)
/** By how many, not how many: two quick taps come before the screen is drawn again, and both have to count */
export const moreSets = (plan: Plan, key: string, exercise: string, by: number, now: Time): Plan =>
  workout(plan, key, (w) => ({ ...w, items: w.items.map((i) => (i.exercise === exercise ? { ...i, sets: Math.min(MOST_SETS, Math.max(1, i.sets + by)) } : i)) }), now)
/** by: 1 is later, -1 is earlier */
export const moveExercise = (plan: Plan, key: string, exercise: string, by: 1 | -1, now: Time): Plan => workout(plan, key, (w) => {
  const from = w.items.findIndex((i) => i.exercise === exercise)
  const other = w.items[from + by]
  if (from < 0 || !other) return w
  const items: PlanItem[] = w.items.with(from + by, w.items[from]!).with(from, other)
  return { ...w, items }
}, now)
