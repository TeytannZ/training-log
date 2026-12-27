// Settings, and the way to the person's own account.
import { useState } from 'react'
import { keep, useAccount, useData, useNow, useSaved, useSync } from '../../app/live'
import { back, go } from '../../app/route'
import { setMissing, setPreferences, type Preferences } from '../../data/store'
import { dayOf, daysBetween } from '../../domain/days'
import { EXERCISES } from '../../content/exercises'
import { ANDROID_FILE } from '../../config'
import { t } from '../../i18n'
import { androidWebsite, useWay } from '../../platform/install'
import { phone } from '../../platform/phone'
import { signOf, useWords } from '../../ui/catalogue'
import { Icon } from '../../ui/icons'
import { Bar, Sheet, Switch } from '../../ui/parts'
import { ChoiceSheet, choiceRows, type Asked } from './Choices'
import { Reminder } from './Reminder'

const a = t.account
const LOOKS = ['auto', 'light', 'dark'] as const
export const Account = () => {
  const { offerLesson, look, firstWeekday, person, backedUp } = useData()
  const today = dayOf(useNow(60_000))
  const me = useAccount()
  const saved = useSaved()
  const { asking } = useSync()
  const [open, setOpen] = useState<'look' | 'week' | 'android' | Asked | null>(null)
  const way = useWay()
  const close = (): void => setOpen(null)
  const set = (x: Preferences): void => { keep(setPreferences(x, Date.now())); close() }
  const row = (name: string, line: string, tap: () => void) => <button type="button" className="row" onClick={tap}><span><b>{name}</b><small>{line}</small></span><Icon name="next" /></button>
  return (
    <>
      <Bar title={a.title} onBack={() => back({ at: 'today' })} />
      <main>
        <div className="rows">
          {me?.status === 'owner' ? row(t.people.list.title, t.people.list.asking(asking), () => go({ at: 'people' })) : null}
          {me ? row(me.name || t.people.me.title, t.people.me.saved[saved], () => go({ at: 'me' })) : null}
          {person.place === 'gym' ? row(a.gym, person.missing.length > 0 ? a.gymMissing(person.missing.length) : a.gymLine, () => go({ at: 'gym' })) : null}
          <Switch on={offerLesson} title={a.lesson} line={a.lessonLine} onChange={(on) => set({ offerLesson: on })} />
          {phone ? <Reminder phone={phone} /> : null}
          {row(a.firstDay, t.num.WEEKDAYS[firstWeekday]!, () => setOpen('week'))}
          {row(a.look, a.looks[look ?? 'auto'], () => setOpen('look'))}
          {choiceRows(row, setOpen)}
          {row(t.backup.title, t.backup.last(backedUp === null ? null : daysBetween(dayOf(backedUp), today)), () => go({ at: 'backup' }))}
          {row(a.again, a.againLine, () => go({ at: 'setup', id: '1' }))}
          {way === 'done' ? null : row(t.install.title, t.install.line, () => go({ at: 'install' }))}
          {ANDROID_FILE && androidWebsite ? row(t.install.android.title, t.install.android.line, () => setOpen('android')) : null}
          {row(a.film, '', () => go({ at: 'setup' }))}
        </div>
        {me === null ? <p className="soft center push" style={{ paddingTop: 16 }}>{a.saved}</p> : null}
      </main>
      {open === 'look' ? <Sheet title={a.look} onClose={close}>{LOOKS.map((x) => <button key={x} type="button" className="option" aria-pressed={x === (look ?? 'auto')} onClick={() => set({ look: x === 'auto' ? undefined : x })}>{a.looks[x]}</button>)}</Sheet> : null}
      {open === 'week' ? <Sheet title={a.firstDay} onClose={close}>{t.num.WEEKDAYS.map((x, i) => <button key={x} type="button" className="option" aria-pressed={i === firstWeekday} onClick={() => set({ firstWeekday: i })}>{x}</button>)}</Sheet> : null}
      {open === 'language' || open === 'unit' || open === 'digits' ? <ChoiceSheet of={open} onClose={close} /> : null}
      {open === 'android' && ANDROID_FILE ? <Sheet title={t.install.android.title} onClose={close} foot={<a className="go" href={ANDROID_FILE} onClick={close}>{t.install.android.go}</a>}><ol className="steps">{t.install.android.steps.map((x) => <li key={x}>{x}</li>)}</ol></Sheet> : null}
    </>
  )
}
/** Machines the gym doesn't have. Switching one off puts a substitute in the schedule */
export const Gym = () => {
  const { person } = useData()
  const words = useWords()
  const machines = Object.values(EXERCISES).filter((e) => e.places.length === 1 && e.places[0] === 'gym')
  return (
    <>
      <Bar title={a.gym} onBack={() => back({ at: 'account' })} />
      <main>
        <p className="soft">{a.gymAsk}</p>
        <div className="rows">{machines.map((e) => <Switch key={e.id} on={!person.missing.includes(e.id)} title={words(e.id).name} line={signOf(words(e.id)) ?? ''} onChange={(on) => keep(setMissing(e.id, !on, Date.now()))} />)}</div>
      </main>
    </>
  )
}
