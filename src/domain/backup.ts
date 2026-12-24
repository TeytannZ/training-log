// Everything on the phone as one text file, and back. SPEC, section 9.
// A file can come from anywhere, so all of it is checked before anything is written (check.ts).
import { checkEverything, Newer, Strange } from './check'
import type { Catalogue } from './plans'
import type { Own, Settings } from './records'
import { counts, finish } from './session'
import type { Plan, Time, Workout } from './types'

export interface Everything { settings: Settings | null; plans: Plan[]; workouts: Workout[]; own: Own[] }
const APP = 'training-log'
const FORMAT = 1

/** Left open in the file: it ends at its last set */
const closed = (w: Workout): Workout => (w.ended !== null ? w : { ...finish(w, w.changed), ended: Math.max(w.started, ...w.items.flatMap((i) => i.log.map((s) => s.at))) })
export const pack = (e: Everything, now: Time): string =>
  JSON.stringify({ app: APP, format: FORMAT, made: now, settings: e.settings && { ...e.settings, choice: null, backedUp: now }, plans: e.plans, workouts: e.workouts.filter(counts).map(closed), own: e.own })

/** newer: made by a later version of the app */
export type Problem = 'notOurs' | 'broken' | 'newer'
export type Read = { made: Time; data: Everything } | { problem: Problem }
export const read = (text: string, ours: Catalogue): Read => {
  let file: unknown
  try { file = JSON.parse(text) } catch { return { problem: text.slice(0, 60).includes(`"app":"${APP}"`) ? 'broken' : 'notOurs' } }
  const { app, format } = (file ?? {}) as { app?: unknown; format?: unknown }
  if (app !== APP) return { problem: 'notOurs' }
  if (typeof format === 'number' && format > FORMAT) return { problem: 'newer' }
  try { return checkEverything(file, ours) } catch (e) {
    if (e instanceof Newer) return { problem: 'newer' }
    if (e instanceof Strange) return { problem: 'broken' }
    throw e
  }
}

/** What has to be written. settings: null leaves them alone. fresh: workouts that this phone doesn't have */
export interface Merged extends Everything { fresh: number }
const later = <T extends { id: string; changed: Time }>(mine: readonly T[], theirs: readonly T[]): T[] => {
  const known = new Map(mine.map((x) => [x.id, x]))
  return theirs.filter((x) => x.changed > (known.get(x.id)?.changed ?? -1))
}
/** A file only adds. It never deletes, and where both have the same thing the later change stays */
export const merge = (phone: Everything, file: Everything, now: Time): Merged => {
  const mine = new Map(phone.workouts.map((w) => [w.id, w]))
  const lost = (w: Workout): boolean => mine.get(w.id)?.deleted === true
  const back = file.workouts.filter(lost).map((w) => ({ ...w, changed: now }))
  const workouts = [...later(phone.workouts, file.workouts.filter((w) => !lost(w))), ...back]
  return {
    settings: phone.settings && file.settings ? (phone.workouts.some(counts) ? joinSettings(phone.settings, file.settings, now) : { ...file.settings, changed: now }) : file.settings,
    plans: later(phone.plans, file.plans), workouts, own: later(phone.own, file.own), fresh: workouts.filter((w) => !mine.has(w.id)).length + back.length,
  }
}
/** Notes, answers and seen lessons of both. Everything else as in mine. null: theirs adds nothing */
export const joinSettings = (mine: Settings, theirs: Settings, now: Time): Settings | null => {
  const seen = [...new Set([...(mine.seen ?? []), ...(theirs.seen ?? [])])]
  const notes = { ...theirs.notes, ...mine.notes }
  const answers = { ...theirs.answers, ...mine.answers }
  const size = (o: object | undefined): number => Object.keys(o ?? {}).length
  const nothing = seen.length === size(mine.seen) && size(notes) === size(mine.notes) && size(answers) === size(mine.answers)
  return nothing ? null : { ...mine, seen, notes, answers, changed: now }
}
