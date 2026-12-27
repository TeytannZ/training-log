// The same thing was changed on two phones. The later change stayed, and the earlier one waits here for 30 days.
import { useState } from 'react'
import { keep, useLive, useNow, useWorkoutName } from '../../app/live'
import { back } from '../../app/route'
import type { Kept as Version } from '../../data/db'
import { bringBack, keptOf } from '../../data/sync'
import { dayOf } from '../../domain/days'
import { t } from '../../i18n'
import { useWords } from '../../ui/catalogue'
import { Icon } from '../../ui/icons'
import { Bar } from '../../ui/parts'

const k = t.people.kept
export const Kept = () => {
  const versions = useLive(() => keptOf(Date.now())) ?? []
  const nameOf = useWorkoutName()
  const words = useWords()
  const today = dayOf(useNow(60_000))
  const [done, setDone] = useState(false)
  const about = ({ value }: Version): [string, string] => {
    if ('day' in value) return [t.num.list([nameOf(value.key), t.num.dayMonth(value.day, today)]), value.deleted ? '' : t.num.list(value.items.filter((i) => i.log.length > 0).map((i) => `${words(i.exercise).name}: ${t.num.sets(i.log.length)}`))]
    return 'week' in value ? [k.plan, t.num.list(value.workouts.map((w) => w.name ?? t.workoutName(w.key)))] : [words(value.id).name, '']
  }
  return (
    <>
      <Bar title={k.title} onBack={() => back({ at: 'me' })} />
      <main>
        <p className="gap">{k.line}</p>
        {done ? <p className="said" role="status"><Icon name="check" /><span>{k.done}</span></p> : null}
        {versions.length === 0 ? <p className="soft">{k.none}</p> : null}
        {versions.map((v) => {
          const [name, line] = about(v)
          return <div key={v.id} className="day-card"><p><b>{name}</b></p>{line ? <p className="soft">{line}</p> : null}<button type="button" className="option" onClick={() => keep(bringBack(v.id, Date.now()).then(() => setDone(true)))}>{k.back}</button></div>
        })}
      </main>
    </>
  )
}
