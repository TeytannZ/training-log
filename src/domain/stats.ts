import type { Session } from './suggest'
import type { Exercise, Grams, Muscle } from './types'

/** Estimated one-rep maximum. The formula gets unreliable above 10 repetitions, so there it says nothing */
export const estimate = (weight: Grams, reps: number): Grams | null =>
  reps < 1 || reps > 10 ? null : reps === 1 ? weight : Math.round(weight * (1 + reps / 30))

export interface Bests { heaviest: Grams | null; estimate: Grams | null }
export const bests = (history: readonly Session[]): Bests => {
  const sets = history.flatMap((s) => s.sets).filter((s) => s.count > 0)
  const max = (a: (number | null)[]): number | null => a.reduce((m, x) => (x !== null && (m === null || x > m) ? x : m), null)
  return { heaviest: max(sets.map((s) => s.weight)), estimate: max(sets.map((s) => estimate(s.weight, s.count))) }
}

/** Sets for each muscle: one if it works most, half if it helps. A muscle that only keeps you steady doesn't count */
export const weeklySets = (done: readonly (readonly [Exercise, number])[]): Map<Muscle, number> => {
  const out = new Map<Muscle, number>()
  const add = (m: Muscle, n: number): unknown => out.set(m, (out.get(m) ?? 0) + n)
  for (const [e, n] of done) {
    for (const m of e.most) add(m, n)
    for (const m of e.helps) add(m, n / 2)
  }
  return out
}
