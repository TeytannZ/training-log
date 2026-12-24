// One file with everything, and back again.
import { EXERCISES } from '../content/exercises'
import { merge, pack, read, type Everything, type Merged, type Read } from '../domain/backup'
import type { Time } from '../domain/types'
import { db } from './db'

const TABLES = [db.workouts, db.plans, db.settings, db.own]
const everything = async (): Promise<Everything> => {
  const [settings, plans, workouts, own] = await Promise.all([db.settings.get('me'), db.plans.toArray(), db.workouts.toArray(), db.own.toArray()])
  return { settings: settings ?? null, plans, workouts, own }
}
export const makeBackup = (now: Time): Promise<string> => db.transaction('r', TABLES, everything).then((e) => pack(e, now))
export const markBackedUp = async (now: Time): Promise<void> => { await db.settings.update('me', { backedUp: now }) }

export type Opened = Extract<Read, { data: Everything }>
export const openBackup = (text: string): Read => read(text, EXERCISES)
/** How many workouts in the file are new for this phone */
export const freshIn = async (file: Everything, now: Time): Promise<number> => merge(await everything(), file, now).fresh
/** All or nothing: if one thing can't be written, nothing is */
export const restore = (file: Opened, now: Time): Promise<Merged> => db.transaction('rw', TABLES, async () => {
  const m = merge(await everything(), file.data, now)
  await db.plans.bulkPut(m.plans)
  await db.own.bulkPut(m.own)
  await db.workouts.bulkPut(m.workouts)
  if (m.settings) await db.settings.put(m.settings)
  return m
})
