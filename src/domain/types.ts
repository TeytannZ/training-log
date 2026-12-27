// Shapes shared by the whole app. Weights are whole grams, so changing kilo to pound never spoils old numbers.
export type Grams = number
/** What weights are read and typed in */
export type Unit = 'kg' | 'lb'
/** A calendar day on the person's own clock: "2026-12-23" */
export type Day = string
/** Milliseconds since 1970 */
export type Time = number

export type Muscle =
  | 'chest' | 'upperChest' | 'lats' | 'midBack' | 'traps' | 'lowerBack' | 'shoulderBlade'
  | 'frontDelt' | 'sideDelt' | 'rearDelt' | 'biceps' | 'triceps' | 'forearm'
  | 'abs' | 'obliques' | 'serratus' | 'quads' | 'hamstrings' | 'glutes' | 'innerThigh' | 'calves'

export type Kind = 'weight' | 'body' | 'assisted' | 'timed'
export type Safety = 'alone' | 'helper' | 'learn'
export type Place = 'gym' | 'dumbbells' | 'none'
/** 0 never trained, 1 less than a year, 2 more than a year */
export type Experience = 0 | 1 | 2
export type Feel = 'heavy' | 'right' | 'light' | 'veryLight'

export interface Exercise {
  id: string
  kind: Kind
  /** Lowest and highest repetitions, or seconds for timed exercises */
  range: readonly [low: number, high: number]
  sets: number
  /** Seconds */
  rest: number
  /** The lightest there is, and the distance between two weights */
  min: Grams
  step: Grams
  /** The unit of min and step, so every suggestion is a round number. Kilos when it isn't said */
  unit?: Unit
  /** Big exercises get warm-up sets of their own */
  big: boolean
  safety: Safety
  /** Everywhere it can be done */
  places: readonly Place[]
  most: readonly Muscle[]
  helps: readonly Muscle[]
  steady: readonly Muscle[]
  /** What to do instead, best first */
  instead: readonly string[]
  /** Added by the person. like: whose movement is drawn */
  own?: { name: string; like: string | null }
}

export interface SetRecord {
  weight: Grams
  /** Repetitions, or seconds for timed exercises */
  count: number
  at: Time
  feel?: Feel
}

export interface Goal {
  weight: Grams
  count: number
  why: GoalReason
}
export type GoalReason = 'first' | 'same' | 'up' | 'top' | 'missed' | 'back' | 'felt'

export interface Item {
  exercise: string
  /** How many sets are planned */
  sets: number
  log: SetRecord[]
  /** Lighter sets still to do before the real ones */
  warmups: Grams[]
  warmupsDone: number
  goal: Goal
  /** The weight on the screen now */
  weight: Grams
  skipped?: boolean
}

export interface Rest {
  ends: Time
  /** Seconds the clock started from, for drawing it */
  total: number
}

export interface Workout {
  id: string
  day: Day
  /** Which workout of the plan: "upper" */
  key: string
  items: Item[]
  /** Which item is on the screen */
  at: number
  rest: Rest | null
  started: Time
  ended: Time | null
  /** Written later without sets: "I trained and didn't log it" */
  byHand?: boolean
  changed: Time
  deleted?: boolean
}

export interface PlanItem { exercise: string; sets: number }
/** name: only when the person chose one */
export interface PlanWorkout { key: string; name?: string; items: PlanItem[] }
export interface Plan {
  id: string
  /** own: the week is not one of ours */
  template: TemplateId | 'own'
  /** Seven days from the first day of the week. null is rest */
  week: (string | null)[]
  workouts: PlanWorkout[]
  changed: Time
}
export type TemplateId = 'full1' | 'full2' | 'full3' | 'fullUpperLower' | 'upperLower' | 'five' | 'pushPullLegs'
