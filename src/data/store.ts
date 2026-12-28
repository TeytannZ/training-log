// Everything that is read from or written to the phone. Screens call these and nothing else.
// Each change reads the newest record inside one transaction, so quick taps and two open tabs never lose anything.
import { EXERCISES, fit, SLOTS } from '../content/exercises'
import { dayOf } from '../domain/days'
import { record, type Answer, type Answers } from '../domain/learn'
import { home, logByHand, pastOf, replaceInPlan, startToday, type AppData, type Choice } from '../domain/home'
import { buildPlan, substitutes, type Catalogue, type Person } from '../domain/plans'
import { closeForgotten, counts, current, reopen, replace, sessionsOf } from '../domain/session'
import { canLog } from '../domain/today'
import { blank } from '../domain/edit'
import type { Shared } from '../domain/share'
import type { Day, Exercise, Plan, TemplateId, Time, Workout } from '../domain/types'
import type { Settings } from '../domain/records'
import { db } from './db'

export interface Loaded extends AppData {
  offerLesson: boolean
  seen: readonly string[]
  notes: Readonly<Record<string, string>>
  answers: Answers
  look: 'light' | 'dark' | null
  backedUp: Time | null
  /** Our exercises and the person's own */
  all: Catalogue
  /** Removed own exercises: still in old workouts, not in the lists */
  removed: readonly string[]
}
const TABLES = [db.workouts, db.plans, db.settings, db.own]
const newId = (): string => crypto.randomUUID()

/** null: a new phone. The first questions come first */
export const load = async (): Promise<Loaded | null> => {
  const me = await db.settings.get('me')
  const plan = me && (await db.plans.get(me.plan))
  if (!me || !plan) return null
  const own = await db.own.toArray()
  const all = own.length > 0 ? { ...EXERCISES, ...Object.fromEntries(own.map((o) => [o.id, fit(o.exercise)])) } : EXERCISES
  const workouts = (await db.workouts.toArray()).filter((w) => !w.deleted)
  return { person: me.person, plan, workouts, choice: me.choice, firstWeekday: me.firstWeekday, offerLesson: me.offerLesson, seen: me.seen ?? [], notes: me.notes ?? {}, answers: me.answers ?? {}, look: me.look ?? null, backedUp: me.backedUp ?? null, all, removed: own.filter((o) => o.removed).map((o) => o.id) }
}
const loaded = async (): Promise<Loaded> => {
  const d = await load()
  if (!d) throw new Error('There is no schedule yet')
  return d
}
/** Another schedule: one of ours, an empty one of their own, or one that was shared. Weights, history, missing machines and settings stay */
export const setUp = (person: Person, from: TemplateId | 'own' | Shared, now: Time): Promise<void> => db.transaction('rw', TABLES, async () => {
  const me = await db.settings.get('me')
  const who = { ...person, missing: me?.person.missing ?? [], learned: me?.person.learned ?? [] }
  const plan = typeof from === 'object' ? from.plan : from === 'own' ? blank(newId(), now) : buildPlan(from, who, EXERCISES, SLOTS, now, newId())
  if (typeof from === 'object') await db.own.bulkPut(from.own.map((exercise) => ({ id: exercise.id, exercise, changed: now })))
  await db.plans.add(plan)
  await db.settings.put({ key: 'me', firstWeekday: 0, offerLesson: true, ...me, person: who, plan: plan.id, choice: null, changed: now })
})
/** Runs when the app opens: closes a workout that was left open */
export const prepare = (now: Time): Promise<void> => db.transaction('rw', TABLES, async () => {
  for (const w of await db.workouts.toArray()) {
    const closed = w.ended === null && !w.deleted ? closeForgotten(w, now) : null
    if (closed) await db.workouts.put(counts(closed) ? closed : { ...closed, deleted: true })
  }
})

const settings = async (change: (s: Settings) => Partial<Settings>, now: Time): Promise<void> => {
  const me = (await db.settings.get('me'))!
  await db.settings.put({ ...me, ...change(me), changed: now })
}
export const choose = (choice: Omit<Choice, 'day'>, now: Time): Promise<void> => settings(() => ({ choice: { ...choice, day: dayOf(now) } }), now)

/** Starts today's workout, or gives the one that is already there */
export const begin = (now: Time): Promise<string> => db.transaction('rw', TABLES, async () => {
  const d = await loaded()
  const h = home(d, d.all, now)
  const there = h.active ?? h.today
  if (there) return there.id
  const w = startToday(d, d.all, now, newId())
  await db.workouts.add(w)
  await settings((s) => ({ choice: s.choice && { ...s.choice, warmupEnds: 0 } }), now)
  return w.id
})
export const change = (id: string, how: (w: Workout) => Workout): Promise<void> => db.transaction('rw', db.workouts, async () => {
  const w = await db.workouts.get(id)
  if (w) await db.workouts.put(how(w))
})
export const remove = (id: string, now: Time): Promise<void> => change(id, (w) => ({ ...w, deleted: true, changed: now }))
export const goOn = (id: string, now: Time): Promise<void> => change(id, (w) => reopen(w, now))

/** Writes a day that was trained but not logged. null when that day can't take one */
export const logDay = (day: Day, key: string, now: Time): Promise<string | null> => db.transaction('rw', TABLES, async () => {
  const d = await loaded()
  if (!canLog(pastOf(d.workouts, d.all), day, dayOf(now), d.firstWeekday)) return null
  const w = logByHand(newId(), day, key, now)
  await db.workouts.add(w)
  return w.id
})
/** Another exercise instead of the one on the screen. forGood: the gym doesn't have that machine */
export const replaceNow = (id: string, fresh: string, forGood: boolean, now: Time): Promise<void> => db.transaction('rw', TABLES, async () => {
  const d = await loaded()
  const w = d.workouts.find((x) => x.id === id)
  if (!w) return
  const old = current(w).exercise
  await db.workouts.put(replace(w, fresh, d.all, sessionsOf(fresh, d.workouts), now))
  if (!forGood) return
  await db.plans.put(replaceInPlan(d.plan, old, fresh, now))
  await settings((s) => ({ person: { ...s.person, missing: [...new Set([...s.person.missing, old])] } }), now)
})

export interface Preferences { offerLesson?: boolean; look?: Settings['look']; firstWeekday?: number }
export const setPreferences = (fresh: Preferences, now: Time): Promise<void> => settings(() => fresh, now)
export const sawLesson = (id: string, now: Time): Promise<void> => settings((s) => ({ seen: [...new Set([...(s.seen ?? []), id])] }), now)
export const answerQuestion = (id: string, answer: Answer, now: Time): Promise<void> => settings((s) => ({ answers: record(s.answers ?? {}, id, answer) }), now)
/** An empty note is removed */
export const setNote = (id: string, text: string, now: Time): Promise<void> => settings((s) => {
  const { [id]: _, ...rest } = s.notes ?? {}
  return { notes: text.trim() ? { ...rest, [id]: text.trim() } : rest }
}, now)
/** Back to an earlier schedule */
export const switchPlan = (id: string, now: Time): Promise<void> => settings(() => ({ plan: id, choice: null }), now)
export const changePlan = (how: (p: Plan) => Plan, now: Time): Promise<void> => db.transaction('rw', TABLES, async () => {
  const plan = await db.plans.get((await db.settings.get('me'))!.plan)
  if (plan) await db.plans.put(how(plan))
  await settings((s) => ({ choice: s.choice && { day: s.choice.day } }), now)
})
/** The gym has it, or not. If it is in the schedule, the best substitute takes its place */
export const setMissing = (id: string, missing: boolean, now: Time): Promise<void> => db.transaction('rw', TABLES, async () => {
  const d = await loaded()
  const rest = d.person.missing.filter((x) => x !== id)
  const person = { ...d.person, missing: missing ? [...rest, id] : rest }
  await settings(() => ({ person }), now)
  const fresh = missing && substitutes(id, person, d.all, [])[0]
  if (fresh) await db.plans.put(replaceInPlan(d.plan, id, fresh, now))
})
/** They learned this lift with a trainer, so it may be suggested */
export const setLearned = (id: string, learned: boolean, now: Time): Promise<void> => settings((s) => {
  const rest = s.person.learned.filter((x) => x !== id)
  return { person: { ...s.person, learned: learned ? [...rest, id] : rest } }
}, now)
export const saveOwn = (exercise: Exercise, now: Time): Promise<void> => db.own.put({ id: exercise.id, exercise, changed: now }).then(() => {})
/** It leaves every workout of the schedule. What was done with it stays */
export const removeOwn = (id: string, now: Time): Promise<void> => db.transaction('rw', TABLES, async () => {
  const own = await db.own.get(id)
  if (own) await db.own.put({ ...own, removed: true, changed: now })
  await changePlan((p) => ({ ...p, changed: now, workouts: p.workouts.map((w) => ({ ...w, items: w.items.filter((i) => i.exercise !== id) })) }), now)
})
