import { useData, useNow, useWorkoutName } from '../../app/live'
import { back, go } from '../../app/route'
import { dayOf } from '../../domain/days'
import { counts } from '../../domain/session'
import { t } from '../../i18n'
import { Icon } from '../../ui/icons'
import { Bar } from '../../ui/parts'

/** Every finished workout, the last one first, under its month */
export const Past = () => {
  const { workouts } = useData()
  const nameOf = useWorkoutName()
  const today = dayOf(useNow(60_000))
  const done = workouts.filter((w) => w.ended !== null && counts(w)).toSorted((a, b) => b.day.localeCompare(a.day))
  const months = [...new Set(done.map((w) => w.day.slice(0, 7)))]
  return (
    <>
      <Bar title={t.progress.past} onBack={() => back({ at: 'progress' })} />
      <main>
        <h1 className="unseen">{t.progress.past}</h1>
        {done.length === 0 ? <div className="message"><p>{t.record.none}</p></div> : null}
        {months.map((m) => (
          <section key={m} className="past-month">
            <h2>{t.num.monthYear(`${m}-01`)}</h2>
            <div className="rows">{done.filter((w) => w.day.startsWith(m)).map((w) => {
              const n = w.items.filter((i) => i.log.length > 0).length
              return <button key={w.id} type="button" className="row" onClick={() => go({ at: 'record', id: w.id })}><span><b>{nameOf(w.key)}</b><small>{t.num.list([`${t.num.date(w.day).weekday} ${t.num.dayMonth(w.day, today)}`, n > 0 ? t.num.exercises(n) : t.record.noDetails])}</small></span><Icon name="next" /></button>
            })}</div>
          </section>
        ))}
      </main>
    </>
  )
}
