// The phone's own database. Changing its shape needs a new version() below the old one, never an edit of the old one.
import Dexie, { type EntityTable } from 'dexie'
import type { Choice } from '../domain/home'
import type { Person } from '../domain/plans'
import type { Answers } from '../domain/learn'
import type { Exercise, Plan, Workout } from '../domain/types'

/** An exercise that the person added. A removed one stays, because old workouts still show its name */
export interface Own { id: string; exercise: Exercise; removed?: boolean; changed: number }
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
  changed: number
}
class Phone extends Dexie {
  workouts!: EntityTable<Workout, 'id'>
  plans!: EntityTable<Plan, 'id'>
  settings!: EntityTable<Settings, 'key'>
  own!: EntityTable<Own, 'id'>
  constructor() {
    super('training-log')
    this.version(1).stores({ workouts: 'id, day, changed', plans: 'id, changed', settings: 'key' })
    this.version(2).stores({ own: 'id, changed' })
  }
}
export const db = new Phone()
