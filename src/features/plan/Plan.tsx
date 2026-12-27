// This week with real dates, one day at a time, and three buttons. SPEC, section 4.
import { useState } from 'react'
import { keep, useData, useNow, useWorkoutName } from '../../app/live'
import { go } from '../../app/route'
import { remove, setUp, switchPlan } from '../../data/store'
import { dayOf } from '../../domain/days'
import { pastOf, schemeOf } from '../../domain/home'
import { expectedWeek, whatNow, type WeekDay } from '../../domain/today'
import type { TemplateId } from '../../domain/types'
import { t } from '../../i18n'
import { useAll, useWords } from '../../ui/catalogue'
import { Icon, type IconName } from '../../ui/icons'
import { Pips, Said, Sheet } from '../../ui/parts'
import { Thumb } from '../../ui/pictures'
import { LogSheet } from '../today/LogSheet'
import { WeekRow } from '../today/WeekRow'
import { TemplateOptions } from './templates'

export const usePlanTitle = (): { name: string; days: number } => {
  const { plan } = useData()
  return { name: plan.template === 'own' ? t.plan.mine : t.schedules[plan.template].name, days: plan.week.filter((k) => k !== null).length }
}
export const Plan = () => {
  const { plan, person, workouts, firstWeekday } = useData()
  const all = useAll()
  const today = dayOf(useNow(60_000))
  const [picked, setPicked] = useState<string | null>(null)
  const [open, setOpen] = useState<'change' | 'log' | null>(null)
  const [note, setNote] = useState<{ text: string; undo: () => void } | null>(null)
  const past = pastOf(workouts, all)
  const scheme = schemeOf(plan, all)
  const week = expectedWeek(scheme, past, today, firstWeekday)
  const now = whatNow(scheme, past, today, firstWeekday)
  const day = week.find((d) => d.day === (picked ?? today)) ?? week.find((d) => d.day === today)!
  const { name, days } = usePlanTitle()
  const change = (to: TemplateId | 'own'): void => {
    const before = plan.id
    setOpen(null)
    keep(setUp(person, to, Date.now()).then(() => {
      setNote({ text: t.plan.changed, undo: () => keep(switchPlan(before, Date.now())) })
      if (to === 'own') go({ at: 'edit' })
    }))
  }
  const buttons: [IconName, string, () => void][] = [
    ['swap', t.plan.change, () => setOpen('change')], ['share', t.plan.share, () => go({ at: 'share' })], ['list', t.plan.library, () => go({ at: 'library' })],
  ]
  return (
    <>
      <main className="tab-page">
        <h1>{t.tabs.plan}</h1>
        <p className="soft">{t.plan.line(name, days)}</p>
        <div className="week-count"><Pips done={now.done} all={now.goal} /><b>{now.done >= now.goal && now.goal > 0 ? t.plan.weekDone : t.today.count(now.done, now.goal, false)}</b></div>
        <WeekRow day={today} picked={day.day} onPick={setPicked} />
        {note ? <Said onUndo={() => { note.undo(); setNote(null) }}>{note.text}</Said> : null}
        <DayCard key={day.day} d={day} today={today} onLog={() => setOpen('log')} />
        <div className="three push">{buttons.map(([icon, text, tap]) => <button key={icon} type="button" onClick={tap}><Icon name={icon} />{text}</button>)}</div>
      </main>
      {open === 'log' ? <LogSheet today={today} start={day.day} onClose={() => setOpen(null)} onDone={(text, id) => { setOpen(null); setNote({ text, undo: () => keep(remove(id, Date.now())) }) }} /> : null}
      {open === 'change' ? (
        <Sheet title={t.plan.change} onClose={() => setOpen(null)} foot={<button type="button" className="text" onClick={() => setOpen(null)}>{t.back}</button>}>
          <button type="button" className="option" onClick={() => go({ at: 'edit' })}>{t.plan.edit}<small>{t.plan.editLine}</small></button>
          <button type="button" className="option" onClick={() => change('own')}>{t.plan.blank}<small>{t.plan.blankLine}</small></button>
          <h2 style={{ marginTop: 16 }}>{t.plan.other}</h2>
          <TemplateOptions person={person} best={null} now={plan.template} onPick={change} />
        </Sheet>
      ) : null}
    </>
  )
}

const DayCard = ({ d, today, onLog }: { d: WeekDay; today: string; onLog: () => void }) => {
  const { plan, workouts } = useData()
  const nameOf = useWorkoutName()
  const words = useWords()
  const { weekday, day } = t.num.date(d.day)
  const done = workouts.find((w) => w.day === d.day && w.ended !== null)
  const did = done?.items.filter((i) => i.log.length > 0).map((i) => i.exercise)
  const planned = plan.workouts.find((w) => w.key === d.key)?.items.map((i) => i.exercise) ?? []
  const list = d.state === 'done' && did?.length ? did : d.state === 'done' || d.state === 'next' ? planned : []
  const title = d.key ? nameOf(d.key) : d.state === 'none' ? t.plan.none : t.plan.rest
  const line = d.state === 'done' ? t.plan.trained : d.state === 'next' ? (d.day === today ? t.plan.isToday : t.plan.expected) : d.state === 'none' ? t.plan.noneLine : t.plan.restLine
  return (
    <section className="day-card">
      <span className="soft">{weekday} <bdi>{t.num.plain(day)}</bdi>{d.day === today ? t.num.list(['', t.plan.today]) : ''}</span>
      <h2>{title}</h2>
      <p className={d.state === 'done' ? 'good' : ''}>{d.state === 'done' ? <Icon name="check" /> : null}{line}</p>
      {list.length > 0 ? <div className="day-list">{list.map((x) => <button key={x} type="button" onClick={() => go({ at: 'exercise', id: x })}><Thumb move={x} /><span>{words(x).name}</span></button>)}</div> : null}
      {done ? <button type="button" className="text" onClick={() => go({ at: 'record', id: done.id })}>{t.record.open}</button> : null}
      {d.state === 'none' ? <button type="button" className="text" onClick={onLog}>{t.plan.log}</button> : null}
    </section>
  )
}
