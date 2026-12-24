// Exercises that a person adds. They take their numbers from a similar one, or from simple defaults for their kind.
import type { Exercise, Kind, Muscle } from './types'

const name = (text: string): string => text.trim().slice(0, 40)

export const ownExercise = (id: string, text: string, like: Exercise): Exercise =>
  ({ ...like, id, instead: [], safety: 'alone', own: { name: name(text), like: like.own ? like.own.like : like.id } })

export type PlainKind = Exclude<Kind, 'assisted'>
/** These numbers are our own starting point. The repetitions follow TRAINING, section 2 */
export const ownPlain = (id: string, text: string, muscle: Muscle, kind: PlainKind): Exercise => ({
  id, kind, sets: 3, rest: 90, big: false, safety: 'alone', places: ['gym', 'dumbbells', 'none'], most: [muscle], helps: [], steady: [], instead: [],
  range: kind === 'timed' ? [20, 60] : [8, kind === 'body' ? 15 : 12], min: kind === 'weight' ? 2500 : 0, step: kind === 'weight' ? 2500 : 0,
  own: { name: name(text), like: null },
})
/** Which movement to draw */
export const pictureOf = (e: Exercise | undefined, id: string): string | null => (e?.own ? e.own.like : id)
