// The week and its workouts. Every change is saved at once.
import { useState } from 'react'
import { keep, useData, useWorkoutName } from '../../app/live'
import { back, go } from '../../app/route'
import { changePlan } from '../../data/store'
import * as edit from '../../domain/edit'
import { minutes, tooMuch } from '../../domain/plans'
import type { Plan } from '../../domain/types'
import { t } from '../../i18n'
import { useAll } from '../../ui/catalogue'
import { Icon } from '../../ui/icons'
import { Bar, Sheet } from '../../ui/parts'
import { Thumb } from '../../ui/pictures'

const e = t.plan.editor
const save = (how: (p: Plan) => Plan): void => keep(changePlan(how, Date.now()))
export const Editor = () => {
  const { plan, firstWeekday } = useData()
  const all = useAll()
  const nameOf = useWorkoutName()
  const [day, setDay] = useState<number | null>(null)
  const weekday = (i: number): number => (firstWeekday + i) % 7
  const training = plan.week.filter((k) => k !== null).length
  return (
    <>
      <Bar title={t.plan.edit} onBack={() => back({ at: 'plan' })} />
      <main>
        <h2>{e.days}</h2><p className="soft">{e.daysLine}</p>
        <ul className="week">
          {plan.week.map((key, i) => (
            <li key={weekday(i)} className={key ? 'next' : 'rest'}>
              <button type="button" aria-label={`${t.num.WEEKDAYS[weekday(i)]}: ${key ? nameOf(key) : t.plan.rest}`} onClick={() => setDay(i)}>
                <i>{key ? t.workoutShort(key) : null}</i><small>{t.num.SHORT_DAYS[weekday(i)]}</small>
              </button>
            </li>
          ))}
        </ul>
        {training > 6 ? <p className="careful">{e.noRest}</p> : null}
        <h2 style={{ marginTop: 18 }}>{e.workouts}</h2>
        <div className="rows">
          {plan.workouts.map((w) => (
            <button key={w.key} type="button" className="row" onClick={() => go({ at: 'edit', id: w.key })}>
              <Thumb move={w.items[0]?.exercise ?? 'barbell'} />
              <span><b>{nameOf(w.key)}</b><small>{t.num.list([w.items.length > 0 ? e.about(w.items.length, minutes(w.items, all)) : e.empty, ...(plan.week.includes(w.key) ? [] : [e.noDay])])}</small></span><Icon name="next" />
            </button>
          ))}
        </div>
        {plan.workouts.length < edit.MOST_WORKOUTS ? <button type="button" className="text" onClick={() => save((p) => edit.addWorkout(p, Date.now()))}>{e.addDay}</button> : null}
        <Much plan={plan} />
      </main>
      {day !== null ? (
        <Sheet title={e.what(t.num.WEEKDAYS[weekday(day)]!)} onClose={() => setDay(null)} foot={<button type="button" className="text" onClick={() => setDay(null)}>{t.back}</button>}>
          {plan.workouts.map((w) => <button key={w.key} type="button" className="option" aria-pressed={plan.week[day] === w.key} onClick={() => { save((p) => edit.setDay(p, day, w.key, Date.now())); setDay(null) }}>{nameOf(w.key)}</button>)}
          {training === 1 && plan.week[day] !== null ? <p className="soft" style={{ marginTop: 12 }}>{e.last}</p>
            : <button type="button" className="option" aria-pressed={plan.week[day] === null} onClick={() => { save((p) => edit.setDay(p, day, null, Date.now())); setDay(null) }}>{t.plan.rest}</button>}
        </Sheet>
      ) : null}
    </>
  )
}

/** Only a word of advice. The schedule stays as they want it. TRAINING, section 1 */
const Much = ({ plan }: { plan: Plan }) => {
  const all = useAll()
  const [why, setWhy] = useState(false)
  const list = tooMuch(plan, all)
  if (list.length === 0) return null
  return (
    <div className="much">
      <p><b className="careful">{e.muchLine}</b> <button type="button" className="link" onClick={() => setWhy(true)}>{t.setup.why}</button></p>
      <ul>{list.map((x) => <li key={x.muscle + x.where}>{(x.where === 'week' ? e.muchWeek : e.muchOnce)(t.muscle[x.muscle], Math.round(x.sets))}</li>)}</ul>
      {why ? <Sheet title={e.muchTitle} onClose={() => setWhy(false)} foot={<button type="button" className="go" onClick={() => setWhy(false)}>{t.close}</button>}>{e.muchText.map((x) => <p key={x}>{x}</p>)}</Sheet> : null}
    </div>
  )
}
