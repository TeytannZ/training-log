// This week: a tick for what was done, an outline for what probably comes. A missed day is never red.
import { useData } from '../../app/live'
import { EXERCISES } from '../../content/exercises'
import { weekday } from '../../domain/days'
import { pastOf, schemeOf } from '../../domain/home'
import { expectedWeek } from '../../domain/today'
import type { Day } from '../../domain/types'
import { t } from '../../i18n'
import { Icon } from '../../ui/icons'

export const WeekRow = ({ day }: { day: Day }) => {
  const { plan, workouts, firstWeekday } = useData()
  return (
    <ul className="week">
      {expectedWeek(schemeOf(plan), pastOf(workouts, EXERCISES), day, firstWeekday).map((d) => {
        const { weekday: name, day: number } = t.num.date(d.day)
        const what = [t.today.dayState[d.state], ...(d.key ? [t.workoutName(d.key)] : [])].join(': ')
        return (
          <li key={d.day} className={`${d.state} ${d.day === day ? 'now' : ''}`}>
            <span className="unseen">{`${name} ${number}، ${what}`}</span>
            <i aria-hidden="true">{d.state === 'done' ? <Icon name="check" /> : d.state === 'next' ? t.workoutShort(d.key!) : null}</i>
            <small aria-hidden="true">{t.num.SHORT_DAYS[weekday(d.day)]}<b>{number}</b></small>
          </li>
        )
      })}
    </ul>
  )
}
