// Workouts as a table for Excel and the like (CSV): one line for each set.
import type { Catalogue } from './plans'
import { counts } from './session'
import type { Workout } from './types'
import { shown } from './units'
import { hasWeight } from './weight'

export interface TableWords { head: readonly string[]; exercise: (id: string) => string; workout: (key: string) => string }

/** Programs run a cell that begins with = + - @ as a formula. Names are typed by people, so an apostrophe goes before it (OWASP) */
const cell = (x: string | number): string => {
  const text = typeof x === 'string' && /^[=+\-@\t\r]/.test(x) ? `'${x}` : String(x)
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}
export const table = (workouts: readonly Workout[], all: Catalogue, words: TableWords): string => {
  const lines = workouts.filter(counts).toSorted((a, b) => a.day.localeCompare(b.day)).flatMap((w) => {
    if (!w.items.some((i) => i.log.length > 0)) return [[w.day, words.workout(w.key), '', '', '', '', '']]
    return w.items.flatMap((i) => i.log.map((s, n) => {
      const e = all[i.exercise]
      const timed = e?.kind === 'timed'
      return [w.day, words.workout(w.key), words.exercise(i.exercise), n + 1, e && hasWeight(e) ? shown(s.weight, e.unit ?? 'kg') : '', timed ? '' : s.count, timed ? s.count : '']
    }))
  })
  // Excel reads Arabic letters only when the file begins with this mark
  return `\uFEFF${[words.head, ...lines].map((l) => l.map(cell).join(',')).join('\r\n')}\r\n`
}
