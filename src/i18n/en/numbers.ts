// Numbers with their words.
import { weekday } from '../../domain/days'
import type { Day, Grams, Kind, SetRecord } from '../../domain/types'
import { shown } from '../../domain/units'
import { choices } from '../../platform/choices'

const word = (n: number, one: string): string => (n === 1 ? one : `${one}s`)
const count = (n: number, one: string): string => `${n} ${word(n, one)}`
export const questions = (n: number): string => count(n, 'question')
export const days = (n: number): string => count(n, 'day')
export const exercises = (n: number): string => (n === 0 ? 'No exercises' : count(n, 'exercise'))
export const reps = (n: number): string => count(n, 'rep')
export const sets = (n: number): string => count(n, 'set')
export const seconds = (n: number): string => count(n, 'second')
export const times = (minutes: number): string => count(minutes, 'minute')
export const gained = (n: number, kind: Kind): string => (kind === 'timed' ? seconds : reps)(n)
export const trainedDays = days
/** After "in" */
export const during = (d: number): string =>
  d < 7 ? days(d) : d < 60 ? count(Math.round(d / 7), 'week') : d < 345 ? count(Math.round(d / 30.4), 'month') : 'a year'
export const repsWord = (n: number, kind: Kind): string => word(n, kind === 'timed' ? 'second' : 'rep')
export const setsWord = (n: number): string => word(n, 'set')

export const UNIT: string = choices.unit
export const weight = (g: Grams): string => String(shown(g, choices.unit))
export const kilos = (g: Grams): string => `${weight(g)} ${UNIT}`
export const plain = (n: number): string => String(n)
export const list = (all: readonly string[]): string => all.join(', ')
export const clock = (s: number): string => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

const from = (d: number): string =>
  d < 14 ? `${d} days ago` : d < 21 ? '2 weeks ago' : d < 28 ? '3 weeks ago' : d < 60 ? 'about a month ago' : 'at least 2 months ago'
export const ago = (d: number): string => (d <= 0 ? 'today' : d === 1 ? 'yesterday' : from(d))
export const soon = (d: number): string => (d <= 0 ? 'today' : d === 1 ? 'tomorrow' : 'in 2 days')

export const WEEKDAYS: readonly string[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
export const SHORT_DAYS: readonly string[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const
export const date = (day: Day): { weekday: string; day: number; month: string } => ({
  weekday: WEEKDAYS[weekday(day)]!, day: Number(day.slice(8)), month: MONTHS[Number(day.slice(5, 7)) - 1]!,
})
/** "20 December", with the year only when it is another one */
export const dayMonth = (day: Day, today: Day): string => {
  const d = date(day)
  return [d.day, d.month, ...(day.slice(0, 4) === today.slice(0, 4) ? [] : [day.slice(0, 4)])].join(' ')
}
export const monthYear = (day: Day): string => `${date(day).month} ${day.slice(0, 4)}`
/** "60 kg, 8 reps" */
export const oneSet = (load: Grams, n: number, kind: Kind): string =>
  list([...(kind === 'weight' || kind === 'assisted' ? [kilos(load)] : []), (kind === 'timed' ? seconds : reps)(n)])
/** "3 sets, 10 reps, 60 kg" */
export const setsDone = (log: readonly SetRecord[], kind: Kind): string => {
  const n = log.map((s) => s.count)
  const same = n.every((x) => x === n[0])
  const how = same ? (kind === 'timed' ? seconds : reps)(n[0] ?? 0) : n.join(' then ')
  const last = log.at(-1)
  return list([sets(log.length), how, ...(last && (kind === 'weight' || kind === 'assisted') ? [kilos(last.weight)] : [])])
}
