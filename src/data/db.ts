// The phone's own database. Changing its shape needs a new version() below the old one, never an edit of the old one.
import Dexie, { type DexieOptions, type EntityTable } from 'dexie'
import type { Own, Settings } from '../domain/records'
import type { Plan, Time, Workout } from '../domain/types'

/** waiting: asked, no answer yet. removed: blocked, the app is locked. owner: approved, and decides about the others.
 * deleted: the owner deleted the account, and this phone empties itself */
export type Status = 'waiting' | 'approved' | 'removed' | 'owner' | 'deleted'
/** The server's own clock */
export interface Stamp { seconds: number; nanoseconds: number }
export interface Person { uid: string; name: string; email: string; status: Status }
/** Who uses this phone. synced: the last time phone and server were the same. cursor: how far we have read */
export interface Account extends Person { key: 'me'; synced: Time | null; cursor: Stamp | null }
/** The change of a record that the server has too */
export interface Synced { id: string; changed: Time }
/** The earlier of two changes of the same thing. until: then it goes */
export interface Kept { id: string; record: string; value: Workout | Plan | Own; until: Time }

export class Phone extends Dexie {
  workouts!: EntityTable<Workout, 'id'>
  plans!: EntityTable<Plan, 'id'>
  settings!: EntityTable<Settings, 'key'>
  own!: EntityTable<Own, 'id'>
  account!: EntityTable<Account, 'key'>
  sync!: EntityTable<Synced, 'id'>
  kept!: EntityTable<Kept, 'id'>
  constructor(options?: DexieOptions) {
    super('training-log', options)
    this.version(1).stores({ workouts: 'id, day, changed', plans: 'id, changed', settings: 'key' })
    this.version(2).stores({ own: 'id, changed' })
    this.version(3).stores({ account: 'key', sync: 'id', kept: 'id, record, until' })
  }
}
export const db = new Phone()
