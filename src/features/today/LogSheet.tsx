// "I trained and didn't log it": first the day, from the last five weeks, then the workout. No weights from memory.
import { useState } from 'react'
import { keep, useData, useWorkoutName } from '../../app/live'
import { logDay } from '../../data/store'
import { addDays, weekOf } from '../../domain/days'
import { pastOf } from '../../domain/home'
import { canLog, LOG_WEEKS } from '../../domain/today'
import type { Day } from '../../domain/types'
import { t } from '../../i18n'
import { useAll } from '../../ui/catalogue'
import { Icon } from '../../ui/icons'
import { Sheet } from '../../ui/parts'

const dayText = (day: Day, today: Day): string => {
  const d = t.num.date(day)
  return day === today ? t.num.ago(0) : t.today.onDay(d.weekday, d.day, d.month)
}
export const LogSheet = ({ today, start = null, onClose, onDone }: { today: Day; start?: Day | null; onClose: () => void; onDone: (text: string, id: string) => void }) => {
  const { workouts, plan, firstWeekday } = useData()
  const all = useAll()
  const nameOf = useWorkoutName()
  const [day, setDay] = useState<Day | null>(start)
  if (day) {
    const save = async (key: string): Promise<void> => {
      const id = await logDay(day, key, Date.now())
      if (id) onDone(t.today.logged(nameOf(key), dayText(day, today)), id)
      else onClose()
    }
    return (
      <Sheet key="what" title={t.today.whatOn(dayText(day, today))} onClose={onClose} foot={<button type="button" className="text" onClick={() => setDay(null)}>{t.today.otherDay}</button>}>
        {plan.workouts.filter((w) => w.items.length > 0).map(({ key }) => <button key={key} type="button" className="option" onClick={() => keep(save(key))}>{nameOf(key)}</button>)}
        <p className="soft" style={{ marginTop: 12 }}>{t.today.onlyDay}</p>
      </Sheet>
    )
  }
  const past = pastOf(workouts, all)
  const first = addDays(weekOf(today, firstWeekday)[0]!, -7 * (LOG_WEEKS - 1))
  const days = Array.from({ length: LOG_WEEKS * 7 }, (_, i) => addDays(first, i))
  return (
    <Sheet key="when" title={t.today.whichDay} onClose={onClose} foot={<button type="button" className="text" onClick={onClose}>{t.back}</button>}>
      <div className="calendar">
        {weekOf(today, firstWeekday).map((d) => <b key={d} aria-hidden="true">{t.num.SHORT_DAYS[new Date(`${d}T12:00:00Z`).getUTCDay()]}</b>)}
        {days.map((d, i) => {
          const { weekday, day: n, month } = t.num.date(d)
          const full = `${weekday} ${t.num.plain(n)} ${month}`
          const small = i === 0 || n === 1 ? month : d === today ? t.tabs.today : null
          if (past.some((p) => p.day === d)) return <span key={d} role="img" aria-label={t.num.list([full, t.today.trained])}><Icon name="check" /></span>
          if (!canLog(past, d, today, firstWeekday)) return <span key={d} className="later" aria-hidden="true">{t.num.plain(n)}</span>
          return <button key={d} type="button" className={d === today ? 'now' : ''} aria-label={full} onClick={() => setDay(d)}>{t.num.plain(n)}{small ? <small>{small}</small> : null}</button>
        })}
      </div>
      <p className="soft center" style={{ marginTop: 8 }}>{t.today.older}</p>
    </Sheet>
  )
}
