// What the phone keeps besides workouts and schedules.
import type { Choice } from './home'
import type { Answers } from './learn'
import type { Person } from './plans'
import type { Exercise, Time } from './types'

/** An exercise that the person added. A removed one stays, because old workouts still show its name */
export interface Own { id: string; exercise: Exercise; removed?: boolean; changed: Time }
export interface Settings {
  key: 'me'
  person: Person
  /** Which plan is used now */
  plan: string
  choice: Choice | null
  firstWeekday: number
  /** Offer "First time? See the movement" */
  offerLesson: boolean
  /** Exercises whose lesson was opened */
  seen?: string[]
  /** What the person wrote about an exercise: the seat, the level of the bench */
  notes?: Record<string, string>
  /** The Learn tab */
  answers?: Answers
  look?: 'light' | 'dark' | undefined
  /** When a copy was last saved to a file */
  backedUp?: Time
  changed: Time
}
