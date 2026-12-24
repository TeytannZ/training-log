// The first questions. A first-timer isn't asked how they recover, because they can't know yet. TRAINING, section 3.
import type { Person } from './plans'
import type { Experience, Place } from './types'

export interface Answers { experience: Experience; slow: boolean; days: number; place: Place }
export type Question = 'experience' | 'recovery' | 'days' | 'place' | 'health'

/** given: they already have a schedule, so its days and place are known */
export const questionsFor = (experience: Experience | undefined, given = false): Question[] =>
  given ? ['experience', 'health'] : ['experience', ...(experience ? ['recovery' as const] : []), 'days', 'place', 'health']

export const personFrom = (a: Answers): Person => ({ experience: a.experience, slow: a.experience > 0 && a.slow, place: a.place, missing: [], learned: [] })
