// Calendar days as text. All counting is done in UTC, so summer time can never add or lose a day.
import type { Day, Time } from './types'

const MS = 86_400_000
const number = (day: Day): number => Math.round(Date.parse(`${day}T00:00:00Z`) / MS)
const text = (n: number): Day => new Date(n * MS).toISOString().slice(0, 10)
const two = (n: number): string => String(n).padStart(2, '0')

/** The day on the person's own clock */
export const dayOf = (time: Time): Day => {
  const d = new Date(time)
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`
}
export const daysBetween = (from: Day, to: Day): number => number(to) - number(from)
export const addDays = (day: Day, n: number): Day => text(number(day) + n)
/** 0 is Sunday */
export const weekday = (day: Day): number => (((number(day) + 4) % 7) + 7) % 7
/** The seven days of the week that holds this day */
export const weekOf = (day: Day, firstWeekday: number): Day[] => {
  const start = addDays(day, -((weekday(day) - firstWeekday + 7) % 7))
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}
