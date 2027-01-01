// Settings. The first screen only shows where things are: a few signs, each with what is chosen now. DESIGN.md, section 10.
import { useState, type ReactNode } from 'react'
import { keep, useAccount, useData, useNow, useSaved, useSync } from '../../app/live'
import { back, go } from '../../app/route'
import { setMissing, setPreferences } from '../../data/store'
import { dayOf, daysBetween } from '../../domain/days'
import { EXERCISES } from '../../content/exercises'
import { ANDROID_FILE } from '../../config'
import { t } from '../../i18n'
import { useColours } from '../../platform/colours'
import { androidWebsite, useWay } from '../../platform/install'
import { phone } from '../../platform/phone'
import { signOf, useWords } from '../../ui/catalogue'
import { Icon, type IconName } from '../../ui/icons'
import { Bar, Sheet, Switch } from '../../ui/parts'
import { ChoiceSheet, choiceRows, chosen, type Asked } from './Choices'
import { Look } from './Look'
import { Reminder } from './Reminder'

const a = t.account
/** Written in both, so nobody gets lost in a language they can't read */
const language = `${a.language} (${a.twoLanguages})`
/** sign: a picture, or the first letter of a name */
const Row = ({ sign, name, line, onTap }: { sign?: IconName | { letter: string }; name: string; line: string; onTap: () => void }) => (
  <button type="button" className="row" onClick={onTap}>
    {sign ? <span className="thumb sign" aria-hidden="true">{typeof sign === 'string' ? <Icon name={sign} /> : sign.letter}</span> : null}
    <span><b>{name}</b>{line ? <small>{line}</small> : null}</span><Icon name="next" />
  </button>
)
const Page = ({ title, children }: { title: string; children: ReactNode }) => <><Bar title={title} onBack={() => back({ at: 'account' })} /><main>{children}</main></>

const Hub = () => {
  const { look, backedUp, person } = useData()
  const today = dayOf(useNow(60_000))
  const me = useAccount()
  const saved = useSaved()
  const { asking } = useSync()
  const colours = useColours()
  const way = useWay()
  const [android, setAndroid] = useState(false)
  const close = (): void => setAndroid(false)
  return (
    <>
      <Bar title={a.title} onBack={() => back({ at: 'today' })} />
      <main className="groups">
        {me ? <div className="group">
          <Row sign={{ letter: [...(me.name || me.email)][0] ?? '' }} name={me.name || t.people.me.title} line={t.people.me.saved[saved]} onTap={() => go({ at: 'me' })} />
          {me.status === 'owner' ? <Row sign="key" name={t.people.list.title} line={t.people.list.asking(asking)} onTap={() => go({ at: 'people' })} /> : null}
        </div> : null}
        <div className="group">
          <Row sign="today" name={a.training} line={person.missing.length > 0 && person.place === 'gym' ? a.gymMissing(person.missing.length) : a.trainingLine(person.place === 'gym', phone !== null)} onTap={() => go({ at: 'account', id: 'training' })} />
          <Row sign="colours" name={a.look} line={`${a.colours[colours]} · ${a.looks[look ?? 'auto']}`} onTap={() => go({ at: 'account', id: 'look' })} />
          <Row sign="globe" name={language} line={chosen()} onTap={() => go({ at: 'account', id: 'language' })} />
          <Row sign="file" name={t.backup.title} line={t.backup.last(backedUp === null ? null : daysBetween(dayOf(backedUp), today))} onTap={() => go({ at: 'backup' })} />
        </div>
        <div className="group">
          {way === 'done' ? null : <Row sign="add" name={t.install.title} line={t.install.line} onTap={() => go({ at: 'install' })} />}
          {ANDROID_FILE && androidWebsite ? <Row sign="phone" name={t.install.android.title} line={t.install.android.line} onTap={() => setAndroid(true)} /> : null}
          <Row sign="play" name={a.film} line="" onTap={() => go({ at: 'setup' })} />
        </div>
        {me === null ? <p className="soft center">{a.saved}</p> : null}
      </main>
      {android && ANDROID_FILE ? <Sheet title={t.install.android.title} onClose={close} foot={<a className="go" href={ANDROID_FILE} onClick={close}>{t.install.android.go}</a>}><ol className="steps">{t.install.android.steps.map((x) => <li key={x}>{x}</li>)}</ol></Sheet> : null}
    </>
  )
}
const Training = () => {
  const { offerLesson, person } = useData()
  return (
    <Page title={a.training}>
      <div className="rows">
        {person.place === 'gym' ? <Row name={a.gym} line={person.missing.length > 0 ? a.gymMissing(person.missing.length) : a.gymLine} onTap={() => go({ at: 'gym' })} /> : null}
        <Row name={a.again} line={a.againLine} onTap={() => go({ at: 'setup', id: '1' })} />
        <Switch on={offerLesson} title={a.lesson} line={a.lessonLine} onChange={(on) => keep(setPreferences({ offerLesson: on }, Date.now()))} />
        {phone ? <Reminder phone={phone} /> : null}
      </div>
    </Page>
  )
}
const Language = () => {
  const { firstWeekday } = useData()
  const [open, setOpen] = useState<'week' | Asked | null>(null)
  const close = (): void => setOpen(null)
  return (
    <>
      <Page title={language}>
        <div className="rows">
          {choiceRows((name, line, tap) => <Row key={name} name={name} line={line} onTap={tap} />, setOpen)}
          <Row name={a.firstDay} line={t.num.WEEKDAYS[firstWeekday]!} onTap={() => setOpen('week')} />
        </div>
      </Page>
      {open === 'week' ? <Sheet title={a.firstDay} onClose={close}>{t.num.WEEKDAYS.map((x, i) => <button key={x} type="button" className="option" aria-pressed={i === firstWeekday} onClick={() => { keep(setPreferences({ firstWeekday: i }, Date.now())); close() }}>{x}</button>)}</Sheet> : open ? <ChoiceSheet of={open} onClose={close} /> : null}
    </>
  )
}
export const Account = ({ id }: { id: string | undefined }) => (id === 'training' ? <Training /> : id === 'look' ? <Page title={a.look}><Look /></Page> : id === 'language' ? <Language /> : <Hub />)

/** Machines the gym doesn't have. Switching one off puts a substitute in the schedule */
export const Gym = () => {
  const { person } = useData()
  const words = useWords()
  const machines = Object.values(EXERCISES).filter((e) => e.places.length === 1 && e.places[0] === 'gym')
  return (
    <>
      <Bar title={a.gym} onBack={() => back({ at: 'account', id: 'training' })} />
      <main>
        <p className="soft">{a.gymAsk}</p>
        <div className="rows">{machines.map((e) => <Switch key={e.id} on={!person.missing.includes(e.id)} title={words(e.id).name} line={signOf(words(e.id)) ?? ''} onChange={(on) => keep(setMissing(e.id, !on, Date.now()))} />)}</div>
      </main>
    </>
  )
}
