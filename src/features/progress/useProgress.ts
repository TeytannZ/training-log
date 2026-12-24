import { useMemo } from 'react'
import { useData, useNow } from '../../app/live'
import { dayOf } from '../../domain/days'
import { progressOf, type Progress } from '../../domain/progress'
import { sessionsOf } from '../../domain/session'
import type { Session } from '../../domain/suggest'
import type { Day } from '../../domain/types'
import { t } from '../../i18n'
import { useAll, useWords } from '../../ui/catalogue'

export interface Trained extends Progress { history: readonly Session[] }
/** Every exercise that was done, the last one first */
export const useProgress = (): { list: Trained[]; today: Day } => {
  const { workouts } = useData()
  const all = useAll()
  const today = dayOf(useNow(60_000))
  const list = useMemo(() => {
    const done = workouts.filter((w) => w.ended !== null)
    return [...new Set(done.flatMap((w) => w.items.map((i) => i.exercise)))].flatMap((id) => {
      const history = all[id] ? sessionsOf(id, done) : []
      const p = all[id] && progressOf(all[id], history, today)
      return p ? [{ ...p, history }] : []
    }).toSorted((a, b) => b.points.at(-1)!.day.localeCompare(a.points.at(-1)!.day))
  }, [workouts, all, today])
  return { list, today }
}
export const useSentence = (): ((p: Progress) => string) => {
  const words = useWords()
  return (p) => { const w = words(p.exercise.id); return t.progress.sentence({ ...p, kind: p.exercise.kind, name: w.name.replaceAll(' ', '\u00A0'), each: !!w.eachHand }) }
}
