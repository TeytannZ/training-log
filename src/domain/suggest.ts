// What to try today, from what was really done. Always only a suggestion, always with its reason.
import { daysBetween } from './days'
import type { Day, Exercise, Goal, SetRecord } from './types'
import { easier, hasWeight, oneStepUp, ours } from './weight'

export const LONG_BREAK = 21
const TIMED_STEP = 5

/** One exercise on one day, without warm-up sets */
export interface Session { day: Day; planned: number; sets: readonly SetRecord[] }

export const inOrder = (all: readonly Session[]): Session[] =>
  all.filter((s) => s.sets.length > 0).toSorted((a, b) => daysBetween(b.day, a.day))

/** The weight of that day: the one used most. If all differ, the last one, because the weight was being found */
export const weightOf = (s: Session): number => {
  const times = new Map<number, number>()
  for (const x of s.sets) times.set(x.weight, (times.get(x.weight) ?? 0) + 1)
  return s.sets.reduce((best, x) => ((times.get(x.weight) ?? 0) >= (times.get(best) ?? 0) ? x.weight : best), s.sets[0]!.weight)
}
const countsOf = (s: Session): number[] => {
  const w = weightOf(s)
  return s.sets.filter((x) => x.weight === w).map((x) => x.count)
}
/** The middle set was under the low number, so one tired last set is not a miss */
const missed = (e: Exercise, s: Session): boolean => {
  const c = countsOf(s).toSorted((a, b) => a - b)
  return c[Math.floor(c.length / 2)]! < e.range[0]
}

export const suggest = (e: Exercise, history: readonly Session[], today: Day): Goal => {
  const [low, high] = e.range
  const past = inOrder(history)
  const last = past.at(-1)
  if (!last) return { weight: e.min, count: e.kind === 'timed' ? low : Math.round((low + high) / 2), why: 'first' }
  const weight = ours(e, weightOf(last))
  const less = hasWeight(e) ? easier(e, weight) : weight
  if (daysBetween(last.day, today) >= LONG_BREAK) return { weight: less, count: low, why: 'back' }
  const before = past.at(-2)
  if (before && missed(e, last) && missed(e, before)) return { weight: less, count: low, why: 'missed' }
  const counts = countsOf(last)
  const worst = Math.min(...counts)
  if (worst >= high && counts.length >= Math.min(2, last.planned)) {
    const up = hasWeight(e) ? oneStepUp(e, weight) : weight
    return up === weight ? { weight, count: high, why: 'top' } : { weight: up, count: low, why: 'up' }
  }
  const count = worst + (e.kind === 'timed' ? TIMED_STEP : 1)
  return { weight, count: Math.min(high, Math.max(low, count)), why: 'same' }
}

/** first: the day the weight was found for the first time. known: is it still known after the last day? */
const finding = (e: Exercise, history: readonly Session[]): { first: Day | null; known: boolean; last: Day | null } => {
  let first: Day | null = null
  let known = false
  let good = 0
  let misses = 0
  let before: Day | null = null
  for (const s of inOrder(history)) {
    if (before && daysBetween(before, s.day) >= LONG_BREAK) { known = false; good = 0; misses = 0 }
    if (missed(e, s)) { misses++; good = 0 } else { good++; misses = 0 }
    if (misses >= 2) { known = false; misses = 0 }
    if (good >= 2 || s.sets.some((x) => x.feel === 'right')) known = true
    if (known) first ??= s.day
    before = s.day
  }
  return { first, known, last: before }
}
/** "How was the weight?" is asked only until the weight is known. today's own sets belong in the history too */
export const shouldAsk = (e: Exercise, history: readonly Session[], today: Day): boolean => {
  if (!hasWeight(e)) return false
  const { known, last } = finding(e, history)
  return !known || (last !== null && daysBetween(last, today) >= LONG_BREAK)
}
export const foundOn = (e: Exercise, history: readonly Session[]): Day | null => finding(e, history).first

/** Low numbers twice in a row in more than half of the exercises: time for an easier week or more rest */
export const mostStruggled = (all: readonly (readonly [Exercise, readonly Session[]])[]): boolean => {
  const known = all.map(([e, h]) => [e, inOrder(h).slice(-2)] as const).filter(([, h]) => h.length === 2)
  const hard = known.filter(([e, h]) => h.every((s) => missed(e, s))).length
  return known.length >= 2 && hard * 2 > known.length
}
