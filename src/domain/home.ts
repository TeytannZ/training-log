// Puts the plan, the finished workouts and today's choice together: what does the first screen show?
import { dayOf } from './days'
import { groupsOfKey, type Catalogue, type Person } from './plans'
import { counts, lighter, sessionsOf, start, unfinished } from './session'
import type { Day, Muscle, Plan, PlanItem, PlanWorkout, Time, Workout } from './types'
import { groupsOf, whatNow, type Group, type Now, type Past, type Scheme, type State } from './today'

/** What the person chose for one day only */
export interface Choice {
  day: Day
  /** Another workout than the one that comes now */
  key?: string
  /** "My body is tired" */
  lighter?: boolean
  resting?: boolean
  /** "I want to train today", on a rest day */
  anyway?: boolean
  /** When the 5 minutes of walking end */
  warmupEnds?: Time
}
export interface AppData {
  person: Person
  plan: Plan
  workouts: Workout[]
  choice: Choice | null
  /** 0 is Sunday */
  firstWeekday: number
}
/** empty: a schedule without exercises */
export type Mode = State | 'lazy' | 'active' | 'empty'
export interface Home {
  mode: Mode
  now: Now
  day: Day
  key: string
  items: PlanItem[]
  active: Workout | null
  /** Today's finished workout, and what is left of it */
  today: Workout | null
  left: PlanItem[]
  next: { key: string; inDays: number }
  /** They chose muscles that worked yesterday. A word of care, not a stop */
  sameAsYesterday: boolean
}

export const pastOf = (workouts: readonly Workout[], all: Catalogue): Past[] =>
  workouts.filter((w) => w.ended !== null && counts(w)).map((w) => {
    const muscles = w.items.filter((i) => i.log.length > 0).flatMap((i) => all[i.exercise]?.most ?? [])
    return { day: w.day, key: w.key, groups: muscles.length > 0 ? groupsOf(muscles) : groupsOfKey(w.key) }
  })
/** What a workout really trains, so a schedule made by hand is treated right too */
export const groupsOfWorkout = (w: PlanWorkout, all: Catalogue): readonly Group[] => {
  const muscles = w.items.flatMap((i) => all[i.exercise]?.most ?? [])
  return muscles.length > 0 ? groupsOf(muscles) : groupsOfKey(w.key)
}
/** Workouts without exercises, or without a day, never come up */
export const schemeOf = (plan: Plan, all: Catalogue): Scheme => {
  const ready = plan.workouts.filter((w) => w.items.length > 0 && plan.week.includes(w.key))
  return { week: plan.week.map((k) => (ready.some((w) => w.key === k) ? k : null)), workouts: ready.map((w) => ({ key: w.key, groups: groupsOfWorkout(w, all) })) }
}
const choiceOf = (d: AppData, day: Day): Choice => (d.choice?.day === day ? d.choice : { day })

export const home = (d: AppData, all: Catalogue, time: Time): Home => {
  const day = dayOf(time)
  const past = pastOf(d.workouts, all)
  const scheme = schemeOf(d.plan, all)
  const now = whatNow(scheme, past, day, d.firstWeekday)
  const choice = choiceOf(d, day)
  const active = d.workouts.find((w) => w.ended === null && !w.deleted) ?? null
  const today = d.workouts.find((w) => w.day === day && w.ended !== null && counts(w)) ?? null
  const picked = d.plan.workouts.find((w) => w.key === choice.key && w.items.length > 0) ?? d.plan.workouts.find((w) => w.key === now.key) ?? d.plan.workouts[0]!
  const items = choice.lighter ? lighter(picked.items) : picked.items
  const mode: Mode = active ? 'active' : scheme.workouts.length === 0 && now.state !== 'done' ? 'empty' : now.state === 'done' ? 'done' : choice.resting ? 'lazy'
    : now.state === 'rest' && (choice.anyway || choice.key) ? 'go' : now.state
  const yesterday = past.filter((p) => p.day < day && now.gap === 1 && p.key === now.last).flatMap((p) => p.groups)
  return {
    mode, now, day, key: picked.key, items, active, today,
    left: today && !today.byHand ? unfinished(today) : [],
    next: { key: now.key, inDays: now.nextIn },
    sameAsYesterday: groupsOfWorkout(picked, all).some((g) => yesterday.includes(g)),
  }
}

export const startToday = (d: AppData, all: Catalogue, time: Time, id: string): Workout => {
  const h = home(d, all, time)
  return start({ id, key: h.key, items: h.items, all, history: (x) => sessionsOf(x, d.workouts), now: time })
}
/** "I trained and didn't log it": the day only, no sets */
export const logByHand = (id: string, day: Day, key: string, now: Time): Workout =>
  ({ id, day, key, items: [], at: 0, rest: null, started: now, ended: now, byHand: true, changed: now })

/** The gym doesn't have it, so the plan changes for good */
export const replaceInPlan = (plan: Plan, old: string, fresh: string, now: Time): Plan => ({
  ...plan, changed: now, workouts: plan.workouts.map((w) => {
    // A workout that already has the other exercise doesn't get it twice
    if (w.items.some((i) => i.exercise === fresh)) return { ...w, items: w.items.filter((i) => i.exercise !== old) }
    return { ...w, items: w.items.map((i) => (i.exercise === old ? { ...i, exercise: fresh } : i)) }
  }),
})

export type Muscles = readonly [most: Muscle[], helps: Muscle[], steady: Muscle[]]
export const musclesOf = (ids: readonly string[], all: Catalogue): Muscles => {
  const list = ids.flatMap((id) => all[id] ?? [])
  const most = [...new Set(list.flatMap((e) => e.most))]
  const helps = [...new Set(list.flatMap((e) => e.helps))].filter((m) => !most.includes(m))
  const steady = [...new Set(list.flatMap((e) => e.steady))].filter((m) => !most.includes(m) && !helps.includes(m))
  return [most, helps, steady]
}
