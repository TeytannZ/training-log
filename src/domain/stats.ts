import type { Grams } from './types'

/** Estimated one-rep maximum. The formula gets unreliable above 10 repetitions, so there it says nothing */
export const estimate = (weight: Grams, reps: number): Grams | null =>
  reps < 1 || reps > 10 ? null : reps === 1 ? weight : Math.round(weight * (1 + reps / 30))
