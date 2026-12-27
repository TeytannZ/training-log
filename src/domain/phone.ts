// What the Android app's alarm and reminder need to know. No screen, no Android here.
import { endRest } from './session'
import type { Time, Workout } from './types'

/** Names one rest: the workout, and how many sets were done before it */
export const restKey = (w: Workout): string => `${w.id}/${w.items.reduce((sum, i) => sum + i.log.length, 0)}`
/** How the alarm stands now. ends and skipped may have been changed with the buttons of the notification */
export interface AlarmNow { key: string; ends: Time; skipped: boolean }
export const heard = (w: Workout, alarm: AlarmNow, now: Time): Workout => {
  if (!w.rest || alarm.key !== restKey(w)) return w
  if (alarm.skipped) return endRest(w, now)
  if (alarm.ends === w.rest.ends) return w
  return { ...w, rest: { ends: alarm.ends, total: Math.max(w.rest.total, (alarm.ends - now) / 1000) }, changed: now }
}
/** clock: "18:30". One reminder for each workout that is due, and never a second one for the same day */
export const remindAt = (now: Time, inDays: number, clock: string): Time => {
  const [hours = 0, minutes = 0] = clock.split(':').map(Number)
  const on = (days: number): Time => { const d = new Date(now); d.setDate(d.getDate() + days); return d.setHours(hours, minutes, 0, 0) }
  const at = on(inDays)
  return at > now ? at : on(inDays + 1)
}
