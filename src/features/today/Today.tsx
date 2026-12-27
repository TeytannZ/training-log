// The first screen: what comes today, why, and one button.
import { useState } from 'react'
import { go } from '../../app/route'
import { keep, useAttention, useData, useNow, useWorkoutName } from '../../app/live'
import { choose, goOn, remove } from '../../data/store'
import { home, type Home } from '../../domain/home'
import { minutes, type Catalogue } from '../../domain/plans'
import { t } from '../../i18n'
import { useAll } from '../../ui/catalogue'
import { Icon } from '../../ui/icons'
import { Pips, Said, Sheet } from '../../ui/parts'
import { Moving, Thumb } from '../../ui/pictures'
import { AddSheet } from './AddSheet'
import { ChangeSheet } from './ChangeSheet'
import { ListSheet } from './ListSheet'
import { LogSheet } from './LogSheet'
import { WeekRow } from './WeekRow'

type Open = 'change' | 'log' | 'list' | 'add' | 'once' | null
const RESTING: readonly Home['mode'][] = ['rest', 'lazy', 'done', 'empty']

const factsOf = (h: Home, all: Catalogue, nameOf: (key: string) => string) => t.today.facts({
  mode: h.mode, name: nameOf(h.active?.key ?? h.key), last: h.now.last && nameOf(h.now.last), gap: h.now.gap ?? 0,
  next: nameOf(h.next.key), inDays: h.next.inDays, minutes: minutes(h.items, all), careful: h.sameAsYesterday,
})

export const Today = () => {
  const data = useData()
  const all = useAll()
  const h = home(data, all, useNow(20_000))
  const [open, setOpen] = useState<Open>(null)
  const [note, setNote] = useState<{ text: string; undo: () => void } | null>(null)
  const close = (): void => setOpen(null)
  const attention = useAttention()
  const facts = factsOf(h, all, useWorkoutName())
  const training = !RESTING.includes(h.mode)
  const items = h.active?.items ?? h.items
  const picture = training ? (items[h.active?.at ?? 0]?.exercise ?? 'barbell') : 'barbell'
  const date = t.num.date(h.day)

  return (
    <>
      <header className="bar wide on-stage"><span><b>{date.weekday}</b> <bdi>{t.num.plain(date.day)}</bdi> {date.month}</span><button type="button" aria-label={attention ?? t.account.open} className={attention ? 'needs-you' : ''} onClick={() => go({ at: 'account' })}><Icon name="account" /></button></header>
      <main>
        <div className="picture bleed today-stage">
          <Moving key={picture} move={picture} today className="cover" />
          <div className="today-title"><span>{facts.tag}</span><h1>{facts.title}</h1></div>
        </div>
        <div className="week-count"><Pips done={h.now.done} all={h.now.goal} /><b>{t.today.count(h.now.done, h.now.goal, training)}</b></div>
        {note ? <Said onUndo={() => { note.undo(); setNote(null) }}>{note.text}</Said> : (
          <p className="say">
            {facts.say}
            {h.mode === 'done' ? <> <button type="button" className="link" onClick={() => setOpen('once')}>{t.today.whyOnce}</button></> : null}
            {training && h.mode !== 'active' && (h.now.gap ?? 0) > 2 ? <> <button type="button" className="link" onClick={() => setOpen('log')}>{t.today.notLoggedAsk}</button></> : null}
          </p>
        )}
        {training
          ? <button type="button" className="thumbs" aria-label={t.today.showList} onClick={() => setOpen('list')}><Thumb move="treadmill" />{items.map((i) => <Thumb key={i.exercise} move={i.exercise} />)}</button>
          : <WeekRow day={h.day} />}
      </main>
      <Buttons h={h} open={setOpen} more={data.plan.workouts.filter((w) => w.items.length > 0).length > 1} />
      {open === 'change' ? <ChangeSheet h={h} onLog={() => setOpen('log')} onClose={close} /> : null}
      {open === 'list' ? <ListSheet items={items} onClose={close} /> : null}
      {open === 'log' ? <LogSheet today={h.day} onClose={close} onDone={(text, id) => { close(); setNote({ text, undo: () => keep(remove(id, Date.now())) }) }} /> : null}
      {open === 'add' && h.today ? <AddSheet workout={h.today} onClose={close} onDone={(text, undo) => { close(); setNote({ text, undo }) }} /> : null}
      {open === 'once' ? (
        <Sheet title={t.today.onceTitle} onClose={close} foot={<button type="button" className="go" onClick={close}>{t.close}</button>}>
          {t.today.onceText.map((x) => <p key={x}>{x}</p>)}
        </Sheet>
      ) : null}
    </>
  )
}

const Buttons = ({ h, open, more }: { h: Home; open: (o: Open) => void; more: boolean }) => {
  if (h.mode === 'active') return <div className="foot"><button type="button" className="go" onClick={() => go({ at: 'workout' })}>{t.today.goOn}</button></div>
  if (h.mode === 'done') {
    const rest = h.today && h.left.length > 0 ? h.today.id : null
    return (
      <div className="foot">
        <button type="button" className={rest ? 'text' : 'go quiet'} onClick={() => open('add')}>{t.today.addForgotten}</button>
        {rest ? <button type="button" className="go quiet" onClick={() => keep(goOn(rest, Date.now()).then(() => go({ at: 'workout' })))}>{t.today.finishRest}</button> : null}
      </div>
    )
  }
  if (h.mode === 'empty') return <div className="foot"><button type="button" className="go" onClick={() => go({ at: 'edit' })}>{t.today.fillPlan}</button></div>
  if (h.mode === 'rest' || h.mode === 'lazy') {
    return (
      <div className="foot">
        <button type="button" className="text" onClick={() => open('log')}>{t.today.notLogged}</button>
        <button type="button" className="go quiet" onClick={() => (more ? open('change') : keep(choose({ anyway: true }, Date.now())))}>{t.today.anyway}</button>
      </div>
    )
  }
  return (
    <div className="foot">
      <button type="button" className="text" onClick={() => open('change')}>{t.today.change}</button>
      <button type="button" className="go" onClick={() => go({ at: 'warmup' })}>{t.today.start}</button>
    </div>
  )
}
