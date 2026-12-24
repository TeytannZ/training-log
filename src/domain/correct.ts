// Correcting a workout that is already written. Old record in, new record out.
import type { Grams, SetRecord, Time, Workout } from './types'

const setLog = (w: Workout, item: number, how: (log: SetRecord[]) => SetRecord[], now: Time): Workout =>
  ({ ...w, items: w.items.map((x, i) => (i === item ? { ...x, log: how(x.log) } : x)), changed: now })

/** set: null changes them all */
export const setWeights = (w: Workout, item: number, set: number | null, weight: Grams, now: Time): Workout =>
  setLog(w, item, (log) => log.map((s, i) => (set === null || i === set ? { ...s, weight } : s)), now)
export const removeSet = (w: Workout, item: number, set: number, now: Time): Workout => setLog(w, item, (log) => log.filter((_, i) => i !== set), now)
/** A set that was forgotten: the same as the last one */
export const addSetLike = (w: Workout, item: number, now: Time): Workout => setLog(w, item, (log) => [...log, ...log.slice(-1)], now)
/** Without any set it would be no workout. Deleting the workout is a choice of its own */
export const canRemoveSet = (w: Workout): boolean => w.items.reduce((n, i) => n + i.log.length, 0) > 1
