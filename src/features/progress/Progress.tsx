// One sentence, one chart, and this month. The rest is one tap deeper. SPEC, section 5.
import { useState } from 'react'
import { useData, useWorkoutName } from '../../app/live'
import { go } from '../../app/route'
import { weekOf } from '../../domain/days'
import { headline, monthOf, trainedDays } from '../../domain/progress'
import { t } from '../../i18n'
import { useWords } from '../../ui/catalogue'
import { Icon, type IconName } from '../../ui/icons'
import { Sheet } from '../../ui/parts'
import { Moving, Thumb } from '../../ui/pictures'
import { Chart } from './Chart'
import { useProgress, useSentence } from './useProgress'

const p = t.progress
export const Progress = ({ id }: { id: string | undefined }) => {
  const { workouts } = useData()
  const { list, today } = useProgress()
  const words = useWords()
  const sentence = useSentence()
  const [choosing, setChoosing] = useState(false)
  const shown = list.find((x) => x.exercise.id === id) ?? headline(list, today)
  if (!shown && !workouts.some((w) => w.ended !== null)) return <main className="tab-page"><h1>{t.tabs.progress}</h1><div className="message"><Moving move="barbell" className="card" /><p className="big">{p.empty}</p></div></main>
  const more: [IconName, string, () => void][] = [['trophy', p.bests, () => go({ at: 'bests' })], ['bars', p.sets, () => go({ at: 'sets' })], ['list', p.past, () => go({ at: 'past' })]]
  const line = shown && p.under(shown.state, shown.of)
  return (
    <>
      <main className="tab-page">
        <h1>{t.tabs.progress}</h1>
        {shown ? (
          <section key={shown.exercise.id}>
            <h2 className="sentence">{sentence(shown)}</h2>
            {line ? <p className="soft">{line}</p> : null}
            {shown.state === 'start' ? null : <Chart data={shown} today={today} />}
            {list.length > 1 ? <button type="button" className="text" onClick={() => setChoosing(true)}>{p.other}</button> : null}
          </section>
        ) : <p className="soft">{p.noSets}</p>}
        <Month today={today} />
        <div className="three push">{more.map(([icon, text, tap]) => <button key={icon} type="button" onClick={tap}><Icon name={icon} />{text}</button>)}</div>
      </main>
      {choosing ? (
        <Sheet title={p.which} onClose={() => setChoosing(false)} foot={<button type="button" className="text" onClick={() => setChoosing(false)}>{t.back}</button>}>
          {list.map((x) => (
            <button key={x.exercise.id} type="button" className="row" aria-current={x === shown ? 'true' : undefined} onClick={() => { setChoosing(false); go({ at: 'progress', id: x.exercise.id }, true) }}>
              <Thumb move={x.exercise.id} /><span><b>{words(x.exercise.id).name}</b><small>{p.amount(x.now, x.of, x.exercise.kind)}</small></span>{x === shown ? <Icon name="check" /> : null}
            </button>
          ))}
        </Sheet>
      ) : null}
    </>
  )
}
const Month = ({ today }: { today: string }) => {
  const { workouts, firstWeekday } = useData()
  const nameOf = useWorkoutName()
  const done = trainedDays(workouts, today)
  return (
    <section className="month">
      <h2>{p.month(done.size)}</h2>
      <div className="calendar">
        {weekOf(today, firstWeekday).map((d) => <b key={d} aria-hidden="true">{t.num.SHORT_DAYS[new Date(`${d}T12:00:00Z`).getUTCDay()]}</b>)}
        {monthOf(today, firstWeekday).map((d, i) => {
          if (d === null) return <span key={i} />
          const { weekday, day, month } = t.num.date(d)
          const w = done.get(d)
          if (w) return <button key={d} type="button" className="trained" aria-label={t.num.list([`${weekday} ${t.num.plain(day)} ${month}`, nameOf(w.key)])} onClick={() => go({ at: 'record', id: w.id })}><Icon name="check" /></button>
          return <span key={d} className={d === today ? 'now' : 'later'} aria-hidden="true">{t.num.plain(day)}</span>
        })}
      </div>
    </section>
  )
}
