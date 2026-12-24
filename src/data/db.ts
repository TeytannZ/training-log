// The phone's own database. Changing its shape needs a new version() below the old one, never an edit of the old one.
import Dexie, { type EntityTable } from 'dexie'
import type { Own, Settings } from '../domain/records'
import type { Plan, Workout } from '../domain/types'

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
