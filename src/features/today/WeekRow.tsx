// This week: a tick for what was done, an outline for what probably comes. A missed day is never red.
import { useData, useWorkoutName } from '../../app/live'
import { weekday } from '../../domain/days'
import { pastOf, schemeOf } from '../../domain/home'
import { expectedWeek } from '../../domain/today'
import type { Day } from '../../domain/types'
import { t } from '../../i18n'
import { useAll } from '../../ui/catalogue'
import { Icon } from '../../ui/icons'

export const WeekRow = ({ day, picked, onPick }: { day: Day; picked?: Day; onPick?: (d: Day) => void }) => {
  const { plan, workouts, firstWeekday } = useData()
  const all = useAll()
  const nameOf = useWorkoutName()
  return (
    <ul className="week">
      {expectedWeek(schemeOf(plan, all), pastOf(workouts, all), day, firstWeekday).map((d) => {
        const { weekday: name, day: n } = t.num.date(d.day)
        const number = t.num.plain(n)
        const what = [t.today.dayState[d.state], ...(d.key ? [nameOf(d.key)] : [])].join(': ')
        const inside = (
          <>
            <span className="unseen">{t.num.list([`${name} ${number}`, what])}</span>
            <i aria-hidden="true">{d.state === 'done' ? <Icon name="check" /> : d.state === 'next' ? t.workoutShort(d.key!) : null}</i>
            <small aria-hidden="true">{t.num.SHORT_DAYS[weekday(d.day)]}<b>{number}</b></small>
          </>
        )
        return (
          <li key={d.day} className={`${d.state} ${d.day === (picked ?? day) ? 'now' : ''}`}>
            {onPick ? <button type="button" aria-pressed={d.day === picked} onClick={() => onPick(d.day)}>{inside}</button> : inside}
          </li>
        )
      })}
    </ul>
  )
}
