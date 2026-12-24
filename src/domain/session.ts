// Everything that can happen during a workout, as plain functions: old record in, new record out.
import { addDays, dayOf } from './days'
import type { Catalogue } from './plans'
import { suggest, type Session } from './suggest'
import { groupsOf } from './today'
import type { Exercise, Feel, Grams, Item, PlanItem, Time, Workout } from './types'
import { warmupSets, type Before } from './warmup'
import { nextAfter } from './weight'

/** A workout nobody touched for this long is over */
const FORGOTTEN = 3 * 3_600_000

const setItem = (w: Workout, i: number, change: Partial<Item>, now: Time): Workout => ({
  ...w, items: w.items.map((x, j) => (j === i ? { ...x, ...change } : x)), changed: now,
})
export const current = (w: Workout): Item => w.items[w.at]!
export const isDone = (i: Item): boolean => i.skipped === true || i.log.length >= i.sets
const nextOpen = (w: Workout): number => {
  if (!isDone(current(w))) return w.at
  const after = w.items.findIndex((x, i) => i > w.at && !isDone(x))
  return after >= 0 ? after : w.items.findIndex((x) => !isDone(x))
}

const makeItem = (e: Exercise, sets: number, history: readonly Session[], now: Time, before: Before): Item => {
  const goal = suggest(e, history, dayOf(now))
  return { exercise: e.id, sets, log: [], warmups: warmupSets(e, goal.weight, before), warmupsDone: 0, goal, weight: goal.weight }
}

export interface StartInput {
  id: string
  key: string
  items: readonly PlanItem[]
  all: Catalogue
  history: (exercise: string) => readonly Session[]
  now: Time
}
export const start = ({ id, key, items, all, history, now }: StartInput): Workout => {
  const used = new Set<string>()
  const made = items.map((p, i) => {
    const e = all[p.exercise]!
    const groups = groupsOf(e.most)
    const before: Before = i === 0 ? 'first' : groups.some((g) => used.has(g)) ? 'warm' : 'newMuscles'
    for (const g of groups) used.add(g)
    return makeItem(e, p.sets, history(e.id), now, before)
  })
  return { id, day: dayOf(now), key, items: made, at: 0, rest: null, started: now, ended: null, changed: now }
}

/** held: the seconds of a timed set, counted by the phone */
export const finishSet = (w: Workout, all: Catalogue, now: Time, held?: number): Workout => {
  const item = current(w)
  const next = setItem(w, w.at, { log: [...item.log, { weight: item.weight, count: held ?? item.goal.count, at: now }] }, now)
  if (nextOpen(next) < 0) return { ...next, rest: null, ended: now }
  const total = all[item.exercise]!.rest
  return { ...next, rest: { ends: now + total * 1000, total } }
}
export const finishWarmup = (w: Workout, now: Time): Workout =>
  setItem(w, w.at, { warmups: current(w).warmups.slice(1), warmupsDone: current(w).warmupsDone + 1 }, now)

export const endRest = (w: Workout, now: Time): Workout => ({ ...w, rest: null, at: Math.max(0, nextOpen(w)), changed: now })
export const moreRest = (w: Workout, seconds: number, now: Time): Workout => {
  if (!w.rest) return w
  const ends = Math.max(w.rest.ends, now) + seconds * 1000
  return { ...w, rest: { ends, total: Math.max(w.rest.total, (ends - now) / 1000) }, changed: now }
}

export const changeCount = (w: Workout, item: number, set: number, by: number, now: Time): Workout =>
  setItem(w, item, { log: w.items[item]!.log.map((x, i) => (i === set ? { ...x, count: Math.max(0, x.count + by) } : x)) }, now)
export const changeWeight = (w: Workout, weight: Grams, now: Time): Workout => setItem(w, w.at, { weight }, now)

/** "How was the weight?" about the last set. Answering again starts from the weight that was lifted */
export const answer = (w: Workout, all: Catalogue, feel: Feel, now: Time): Workout => {
  const item = current(w)
  const last = item.log.at(-1)
  if (!last) return w
  const weight = nextAfter(all[item.exercise]!, last.weight, last.count, feel)
  return setItem(w, w.at, { log: [...item.log.slice(0, -1), { ...last, feel }], weight, goal: { ...item.goal, weight, why: 'felt' } }, now)
}

/** The repetitions of the last set. If the weight was already answered, the next weight follows */
export const correctLast = (w: Workout, all: Catalogue, by: number, now: Time): Workout => {
  const next = changeCount(w, w.at, current(w).log.length - 1, by, now)
  const feel = current(next).log.at(-1)?.feel
  return feel ? answer(next, all, feel, now) : next
}

/** Takes back the last set, also when it ended the workout */
export const undo = (w: Workout, now: Time): Workout => {
  const { log } = current(w)
  const last = log.at(-1)
  return last ? { ...setItem(w, w.at, { log: log.slice(0, -1), weight: last.weight }, now), rest: null, ended: null } : w
}

/** The last set was only a warm-up, so it stops counting */
export const wasWarmup = (w: Workout, now: Time): Workout => {
  const { log, warmupsDone } = current(w)
  return log.length > 0 ? setItem(w, w.at, { log: log.slice(0, -1), warmupsDone: warmupsDone + 1 }, now) : w
}
/** The machine is busy: the next exercise first, then back to this one */
export const later = (w: Workout, now: Time): Workout => {
  const next = w.items.findIndex((x, i) => i > w.at && !isDone(x))
  if (next < 0) return w
  const items = [...w.items]
  const [a, b] = [items[w.at]!, items[next]!]
  items[w.at] = b
  items[next] = a
  return { ...w, items, changed: now }
}
export const canDoLater = (w: Workout): boolean => current(w).log.length === 0 && later(w, 0) !== w

export const skip = (w: Workout, now: Time): Workout => {
  const next = { ...setItem(w, w.at, { skipped: true }, now), rest: null }
  const at = nextOpen(next)
  return at < 0 ? { ...next, ended: now } : { ...next, at }
}
export const addSet = (w: Workout, now: Time): Workout => setItem(w, w.at, { sets: current(w).sets + 1 }, now)
export const replace = (w: Workout, id: string, all: Catalogue, history: readonly Session[], now: Time): Workout =>
  setItem(w, w.at, makeItem(all[id]!, current(w).sets, history, now, w.at === 0 ? 'first' : 'warm'), now)

export const finish = (w: Workout, now: Time): Workout => ({ ...w, rest: null, ended: now, changed: now })
/** Back from the finish screen, to what was there before */
export const resume = (w: Workout, now: Time): Workout => {
  const item = current(w)
  if (item.skipped) {
    const { skipped: _, ...rest } = item
    return { ...w, items: w.items.map((x, i) => (i === w.at ? rest : x)), ended: null, changed: now }
  }
  return item.log.length >= item.sets ? undo(w, now) : { ...w, ended: null, changed: now }
}
/** A workout without a single set never happened */
export const counts = (w: Workout): boolean => !w.deleted && (w.byHand === true || w.items.some((i) => i.log.length > 0))
export const unfinished = (w: Workout): PlanItem[] =>
  w.items.filter((i) => i.log.length < i.sets).map((i) => ({ exercise: i.exercise, sets: i.sets - i.log.length }))
/** "Finish what is left" goes on with the same record, so a day still holds one workout */
export const reopen = (w: Workout, now: Time): Workout => {
  const items = w.items.map(({ skipped: _, ...i }) => i)
  return { ...w, items, at: Math.max(0, items.findIndex((i) => !isDone(i))), rest: null, ended: null, changed: now }
}
export const addForgotten = (w: Workout, exercise: string, sets: number, weight: Grams, count: number, now: Time): Workout => {
  const log = Array.from({ length: sets }, () => ({ weight, count, at: now }))
  const item: Item = { exercise, sets, log, warmups: [], warmupsDone: 0, goal: { weight, count, why: 'same' }, weight }
  const place = w.items.findIndex((i) => i.exercise === exercise && i.log.length === 0)
  return { ...w, items: place < 0 ? [...w.items, item] : w.items.map((x, i) => (i === place ? item : x)), changed: now }
}

/** "My body is tired": one set less of everything, but not under two */
export const lighter = (items: readonly PlanItem[]): PlanItem[] => items.map((i) => ({ ...i, sets: Math.min(i.sets, Math.max(2, i.sets - 1)) }))

/** Left open and forgotten: it ends at its last set. null means it is still going */
export const closeForgotten = (w: Workout, now: Time): Workout | null => {
  const last = Math.max(w.started, ...w.items.flatMap((i) => i.log.map((s) => s.at)))
  return now - Math.max(last, w.rest?.ends ?? 0) < FORGOTTEN ? null : { ...finish(w, now), ended: last }
}

/** Written days after the workout, so from memory. It counts as done, but no suggestion and no chart is built on it */
const remembered = (w: Workout, at: Time): boolean => dayOf(at) > addDays(w.day, 1)
/** What was really done of one exercise, day by day */
export const sessionsOf = (exercise: string, all: readonly Workout[]): Session[] =>
  all.filter((w) => !w.deleted).flatMap((w) => w.items.filter((i) => i.exercise === exercise && i.log.length > 0 && !remembered(w, i.log[0]!.at)).map((i) => ({ day: w.day, planned: i.sets, sets: i.log })))
