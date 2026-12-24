// Checks a backup file piece by piece and builds a clean copy, so nothing unknown gets in. Anything strange throws.
import type { Everything } from './backup'
import { addDays, dayOf } from './days'
import { TEMPLATES, type Catalogue, type Person } from './plans'
import type { Own, Settings } from './records'
import type { Exercise, Item, Muscle, Plan, SetRecord, TemplateId, Time, Workout } from './types'

export class Strange extends Error {}
/** Something that only a later version of the app can know */
export class Newer extends Error {}

type Obj = Record<string, unknown>
const must = (ok: boolean): void => { if (!ok) throw new Strange() }
const obj = (x: unknown): Obj => { must(typeof x === 'object' && x !== null && !Array.isArray(x)); return x as Obj }
const list = <T>(x: unknown, one: (x: unknown) => T, most: number): T[] => { must(Array.isArray(x) && x.length <= most); return (x as unknown[]).map((v) => one(v)) }
const text = (x: unknown, most = 1000): string => { must(typeof x === 'string' && x.length <= most); return x as string }
const id = (x: unknown): string => { must(/^[\w-]{1,64}$/.test(text(x))); return x as string }
const num = (x: unknown, low = 0, high = 1e15): number => { must(typeof x === 'number' && Number.isFinite(x) && x >= low && x <= high); return x as number }
const whole = (x: unknown, low: number, high: number): number => { must(Number.isInteger(num(x, low, high))); return x as number }
const yes = (x: unknown): boolean => { must(typeof x === 'boolean'); return x as boolean }
const oneOf = <T>(x: unknown, all: readonly T[]): T => { must(all.includes(x as T)); return x as T }
const orNull = <T>(x: unknown, one: (x: unknown) => T): T | null => (x === null ? null : one(x))
/** Only when it is there */
const maybe = <K extends string, T>(o: Obj, key: K, one: (x: unknown) => T): Partial<Record<K, T>> => (o[key] === undefined ? {} : { [key]: one(o[key]) }) as Partial<Record<K, T>>
const book = <T>(x: unknown, one: (x: unknown) => T): Record<string, T> => {
  const all = Object.entries(obj(x))
  must(all.length <= 2000)
  return Object.fromEntries(all.map(([k, v]) => [id(k), one(v)]))
}
const unique = <T extends { id: string }>(all: T[]): T[] => { must(new Set(all.map((x) => x.id)).size === all.length); return all }

const MUSCLES: readonly Muscle[] = ['chest', 'upperChest', 'lats', 'midBack', 'traps', 'lowerBack', 'shoulderBlade', 'frontDelt', 'sideDelt', 'rearDelt', 'biceps', 'triceps', 'forearm', 'abs', 'obliques', 'serratus', 'quads', 'hamstrings', 'glutes', 'innerThigh', 'calves']
/** Far above anything a person can enter: the app must always be able to read its own file */
const GRAMS = 1e9
const grams = (x: unknown): number => num(x, 0, GRAMS)
const count = (x: unknown): number => whole(x, 0, 1e9)
const day = (x: unknown): string => {
  must(/^\d{4}-\d{2}-\d{2}$/.test(text(x)) && !Number.isNaN(Date.parse(`${x as string}T00:00:00Z`)) && addDays(x as string, 0) === x)
  return x as string
}

const setOf = (x: unknown): SetRecord => {
  const o = obj(x)
  return { weight: grams(o.weight), count: count(o.count), at: num(o.at), ...maybe(o, 'feel', (f) => oneOf(f, ['heavy', 'right', 'light', 'veryLight'] as const)) }
}
const itemOf = (x: unknown): Item => {
  const o = obj(x)
  const goal = obj(o.goal)
  return {
    exercise: id(o.exercise), sets: whole(o.sets, 0, 100), log: list(o.log, setOf, 100), warmups: list(o.warmups, grams, 20), warmupsDone: whole(o.warmupsDone, 0, 100),
    goal: { weight: grams(goal.weight), count: count(goal.count), why: oneOf(goal.why, ['first', 'same', 'up', 'top', 'missed', 'back', 'felt'] as const) },
    weight: grams(o.weight), ...maybe(o, 'skipped', yes),
  }
}
/** A file never holds an open workout, so there is no rest clock in it */
const workoutOf = (x: unknown): Workout => {
  const o = obj(x)
  const items = list(o.items, itemOf, 60)
  return {
    id: id(o.id), day: day(o.day), key: id(o.key), items, at: whole(o.at, 0, Math.max(0, items.length - 1)), rest: null,
    started: num(o.started), ended: num(o.ended), ...maybe(o, 'byHand', yes), ...maybe(o, 'deleted', yes), changed: num(o.changed),
  }
}
const planOf = (x: unknown): Plan => {
  const o = obj(x)
  const workouts = list(o.workouts, (w) => {
    const p = obj(w)
    return { key: id(p.key), ...maybe(p, 'name', text), items: list(p.items, (i) => ({ exercise: id(obj(i).exercise), sets: whole(obj(i).sets, 1, 100) }), 60) }
  }, 20)
  const week = list(o.week, (k) => orNull(k, id), 7)
  must(week.length === 7 && week.every((k) => k === null || workouts.some((w) => w.key === k)))
  return { id: id(o.id), template: oneOf(o.template, [...(Object.keys(TEMPLATES) as TemplateId[]), 'own'] as const), week, workouts, changed: num(o.changed) }
}
const personOf = (x: unknown): Person => {
  const o = obj(x)
  return { experience: oneOf(o.experience, [0, 1, 2] as const), slow: yes(o.slow), place: oneOf(o.place, ['gym', 'dumbbells', 'none'] as const), missing: list(o.missing, id, 500), learned: list(o.learned, id, 500) }
}
const settingsOf = (x: unknown): Settings => {
  const o = obj(x)
  return {
    key: 'me', person: personOf(o.person), plan: id(o.plan), choice: null, firstWeekday: whole(o.firstWeekday, 0, 6), offerLesson: yes(o.offerLesson),
    ...maybe(o, 'seen', (s) => list(s, id, 2000)), ...maybe(o, 'notes', (n) => book(n, text)), ...maybe(o, 'answers', (a) => book(a, (v) => oneOf(v, ['right', 'wrong', 'unsure'] as const))),
    ...maybe(o, 'look', (l) => oneOf(l, ['light', 'dark'] as const)), ...maybe(o, 'backedUp', (b) => num(b)), changed: num(o.changed),
  }
}
const exerciseOf = (x: unknown): Exercise => {
  const o = obj(x)
  const own = obj(o.own)
  const range = list(o.range, count, 2)
  const muscles = (m: unknown): Muscle[] => list(m, (v) => oneOf(v, MUSCLES), 21)
  must(range.length === 2 && range[0]! <= range[1]!)
  return {
    id: id(o.id), kind: oneOf(o.kind, ['weight', 'body', 'assisted', 'timed'] as const), range: [range[0]!, range[1]!], sets: whole(o.sets, 1, 100), rest: whole(o.rest, 0, 3600),
    min: grams(o.min), step: grams(o.step), big: yes(o.big), safety: oneOf(o.safety, ['alone', 'helper', 'learn'] as const), places: list(o.places, (p) => oneOf(p, ['gym', 'dumbbells', 'none'] as const), 3),
    most: muscles(o.most), helps: muscles(o.helps), steady: muscles(o.steady), instead: list(o.instead, id, 50), own: { name: text(own.name), like: orNull(own.like, id) },
  }
}
const ownOf = (x: unknown): Own => {
  const o = obj(x)
  const own: Own = { id: id(o.id), exercise: exerciseOf(o.exercise), ...maybe(o, 'removed', yes), changed: num(o.changed) }
  must(own.id === own.exercise.id)
  return own
}

type Known = (exercise: string) => boolean
const used = (x: Plan | Workout): string[] => ('week' in x ? x.workouts.flatMap((w) => w.items) : x.items).map((i) => i.exercise)
const onlyKnown = (names: readonly string[], known: Known): void => { if (!names.every(known)) throw new Newer() }

/** One record that came from the server */
export const checkRecord = {
  own: (x: unknown, known: Known): Own => { const own = ownOf(x); onlyKnown(own.exercise.own!.like ? [own.exercise.own!.like] : [], known); return own },
  plan: (x: unknown, known: Known): Plan => { const plan = planOf(x); onlyKnown(used(plan), known); return plan },
  workout: (x: unknown, known: Known): Workout => { const w = workoutOf(x); onlyKnown(used(w), known); return w },
  settings: (x: unknown): Settings => settingsOf(x),
}

export const checkEverything = (file: unknown, ours: Catalogue): { made: Time; data: Everything } => {
  const o = obj(file)
  const own = unique(list(o.own, ownOf, 1000))
  const plans = unique(list(o.plans, planOf, 5000))
  const workouts = unique(list(o.workouts, workoutOf, 50_000))
  const settings = settingsOf(o.settings)
  const made = num(o.made)
  must(!own.some((x) => Object.hasOwn(ours, x.id)) && !workouts.some((w) => w.deleted) && plans.some((p) => p.id === settings.plan) && dayOf(made) !== '')
  const known = (x: string): boolean => Object.hasOwn(ours, x) || own.some((e) => e.id === x)
  onlyKnown([...plans, ...workouts].flatMap(used), known)
  onlyKnown(own.flatMap((e) => e.exercise.own!.like ?? []), (x) => Object.hasOwn(ours, x))
  return { made, data: { settings, plans, workouts, own } }
}
