// Building a schedule from movements, so one plan works in a gym or with dumbbells. Reasons: TRAINING, sections 1 to 3.
import type { Group } from './today'
import type { Exercise, Experience, Muscle, Place, Plan, PlanItem, PlanWorkout, TemplateId, Time } from './types'

export type Catalogue = Readonly<Record<string, Exercise>>
export type Slot = 'squat' | 'quads' | 'hamstrings' | 'calves' | 'chest' | 'upperChest' | 'shoulders' | 'triceps' | 'row' | 'pulldown' | 'biceps' | 'core'
/** For every movement, the exercises that fill it, best first */
export type Slots = Readonly<Record<Slot, readonly string[]>>
export interface Person {
  experience: Experience
  /** One rest day is not enough for them */
  slow: boolean
  place: Place
  /** Exercises whose machine is not in their gym */
  missing: readonly string[]
  /** Lifts they learned with a trainer */
  learned: readonly string[]
}

const WORKOUTS = {
  full: ['squat', 'chest', 'row', 'hamstrings', 'shoulders'],
  upper: ['chest', 'row', 'shoulders', 'pulldown', 'triceps', 'biceps'],
  lower: ['squat', 'quads', 'hamstrings', 'calves', 'core'],
  push: ['chest', 'upperChest', 'shoulders', 'triceps'],
  pull: ['row', 'pulldown', 'biceps'],
  legs: ['squat', 'quads', 'hamstrings', 'calves', 'core'],
} as const satisfies Record<string, readonly Slot[]>
type Key = keyof typeof WORKOUTS
const GROUPS: Record<Key, readonly Group[]> = {
  full: ['legs', 'push', 'pull'], upper: ['push', 'pull'], lower: ['legs'], push: ['push'], pull: ['pull'], legs: ['legs'],
}
/** For a day that was logged without its exercises. An unknown name counts as everything, which is the careful guess */
export const groupsOfKey = (key: string): readonly Group[] => (Object.hasOwn(GROUPS, key) ? GROUPS[key as Key] : ['push', 'pull', 'legs'])

const R = null
export const TEMPLATES: Record<TemplateId, readonly (Key | null)[]> = {
  full1: ['full', R, R, R, R, R, R],
  full2: ['full', R, R, 'full', R, R, R],
  full3: ['full', R, 'full', R, 'full', R, R],
  fullUpperLower: ['full', R, R, 'upper', 'lower', R, R],
  upperLower: ['upper', 'lower', R, 'upper', 'lower', R, R],
  five: ['upper', 'lower', R, 'push', 'pull', 'legs', R],
  pushPullLegs: ['push', 'pull', 'legs', 'push', 'pull', 'legs', R],
}

export type Fit = 'best' | 'good' | 'enough' | 'possible' | 'tooMuch'
/** How well a number of days suits this person. Only advice, nothing is blocked */
export const dayFit = (days: number, experience: Experience, slow: boolean): Fit => {
  if (days === 1) return 'possible'
  if (days === 2) return 'enough'
  if (experience === 0 || slow) return days === 3 ? 'best' : days === 4 ? 'possible' : 'tooMuch'
  if (days <= 4) return 'good'
  return days === 6 && experience === 1 ? 'tooMuch' : 'possible'
}

/** The suggested schedule first, then others worth comparing */
export const optionsFor = (days: number, experience: Experience, slow: boolean, place: Place = 'gym'): TemplateId[] => {
  if (days <= 1) return ['full1', 'full2']
  if (days === 2) return ['full2', 'fullUpperLower']
  if (days === 3) return slow ? ['fullUpperLower', 'full3'] : ['full3', 'fullUpperLower']
  if (days === 4) return ['upperLower', 'fullUpperLower']
  // a day that only pulls would have one exercise in it
  if (place === 'none') return ['upperLower', 'fullUpperLower', 'full3']
  const many: TemplateId = days === 5 ? 'five' : 'pushPullLegs'
  if (slow) return ['upperLower', many, 'fullUpperLower']
  return experience ? [many, 'upperLower', 'fullUpperLower'] : [many, 'full3', 'upperLower']
}

/** Is this exercise possible and sensible for this person, without asking them first? */
export const suits = (e: Exercise, p: Person): boolean =>
  e.places.includes(p.place) && !p.missing.includes(e.id) && (e.safety === 'alone' || p.experience === 2 || p.learned.includes(e.id))

const fill = (key: Key, p: Person, all: Catalogue, slots: Slots): PlanItem[] => {
  const items: PlanItem[] = []
  for (const slot of WORKOUTS[key]) {
    const id = slots[slot].find((x) => all[x] && suits(all[x], p) && !items.some((i) => i.exercise === x))
    if (id) items.push({ exercise: id, sets: all[id]!.sets })
  }
  return items
}

export const buildPlan = (template: TemplateId, p: Person, all: Catalogue, slots: Slots, now: Time, id: string): Plan => {
  const week = TEMPLATES[template]
  const keys = [...new Set(week.filter((k) => k !== null))]
  const workouts: PlanWorkout[] = keys.map((key) => ({ key, items: fill(key, p, all, slots) }))
  return { id, template, week: [...week], workouts, changed: now }
}

export interface Excess { muscle: Muscle; where: string; sets: number }
const SESSION_MAX = 10
const WEEK_MAX = 20
/** More than 10 sets for a muscle in one workout, or 20 in a week. A helping muscle counts half */
export const tooMuch = (plan: Plan, all: Catalogue): Excess[] => {
  const out: Excess[] = []
  const week = new Map<Muscle, number>()
  for (const w of plan.workouts) {
    const one = new Map<Muscle, number>()
    const add = (m: Muscle, n: number): unknown => one.set(m, (one.get(m) ?? 0) + n)
    for (const i of w.items) {
      for (const m of all[i.exercise]?.most ?? []) add(m, i.sets)
      for (const m of all[i.exercise]?.helps ?? []) add(m, i.sets / 2)
    }
    const times = plan.week.filter((k) => k === w.key).length
    for (const [muscle, sets] of one) {
      if (sets > SESSION_MAX) out.push({ muscle, where: w.key, sets })
      week.set(muscle, (week.get(muscle) ?? 0) + sets * times)
    }
  }
  for (const [muscle, sets] of week) if (sets > WEEK_MAX) out.push({ muscle, where: 'week', sets })
  return out
}

/** About how long: 5 minutes of warm-up, every set with its rest, and a minute and a half to change machines */
export const minutes = (items: readonly PlanItem[], all: Catalogue): number => {
  const seconds = items.reduce((sum, i) => sum + 90 + i.sets * ((all[i.exercise]?.rest ?? 90) + 40), 300)
  return Math.round(seconds / 300) * 5
}

/** What to do when the machine is not there */
export const substitutes = (id: string, p: Person, all: Catalogue, used: readonly string[]): string[] =>
  (all[id]?.instead ?? []).filter((x) => all[x] && suits(all[x], p) && !used.includes(x))
