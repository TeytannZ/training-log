// The phone's own database. Changing its shape needs a new version() below the old one, never an edit of the old one.
import Dexie, { type EntityTable } from 'dexie'
import type { Choice } from '../domain/home'
import type { Person } from '../domain/plans'
import type { Plan, Workout } from '../domain/types'

export interface Settings {
  key: 'me'
  person: Person
  /** Which plan is used now */
  plan: string
  choice: Choice | null
  firstWeekday: number
  /** Offer "First time? See the movement" */
  offerLesson: boolean
  changed: number
}
class Phone extends Dexie {
  workouts!: EntityTable<Workout, 'id'>
  plans!: EntityTable<Plan, 'id'>
  settings!: EntityTable<Settings, 'key'>
  constructor() {
    super('training-log')
    this.version(1).stores({ workouts: 'id, day, changed', plans: 'id, changed', settings: 'key' })
  }
}
export const db = new Phone()
