// Lighter sets before the real ones: about 40% and 80%, 6 repetitions each. TRAINING, section 7.
import type { Exercise, Grams } from './types'
import { snap } from './weight'

export const WARMUP_REPS = 6
/** first: the first exercise. newMuscles: a later one for muscles that did nothing yet. warm: already worked today */
export type Before = 'first' | 'newMuscles' | 'warm'

export const warmupSets = (e: Exercise, weight: Grams, before: Before): Grams[] => {
  // The lightest weights are a warm-up by themselves, and a helping machine has no light side to start from
  if (e.kind !== 'weight' || weight < e.min * 2 || before === 'warm') return []
  if (before === 'newMuscles' && !e.big) return []
  const parts = before === 'first' ? [0.4, 0.8] : [0.8]
  return [...new Set(parts.map((p) => snap(e, weight * p)))].filter((w) => w < weight)
}
