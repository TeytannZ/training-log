// A new phone: a short film, four or five questions, then one suggested schedule. Nothing is saved before the schedule is chosen.
import { use, useEffect, useState, type ReactNode } from 'react'
import { Data, keep } from '../../app/live'
import { back as goBack, go } from '../../app/route'
import { EXERCISES } from '../../content/exercises'
import { setUp } from '../../data/store'
import { dayFit } from '../../domain/plans'
import { personFrom, questionsFor, type Answers, type Question } from '../../domain/setup'
import type { Shared } from '../../domain/share'
import { t } from '../../i18n'
import { Icon } from '../../ui/icons'
import { Sheet } from '../../ui/parts'
import { Moving } from '../../ui/pictures'
import { given } from './given'
import { Intro } from './Intro'
import { Welcome } from './Welcome'
import { Suggestion } from './Suggestion'

const PLACES = ['gym', 'dumbbells', 'none'] as const
const PICTURES: Partial<Record<Question, string>> = { experience: 'barbell', recovery: 'legPress', days: 'treadmill', place: 'dumbbell' }

export const Setup = ({ step }: { step: number }) => {
  const [answers, setAnswers] = useState<Partial<Answers>>({})
  const [sick, setSick] = useState(false)
  const [own, setOwn] = useState(false)
  const back = <button type="button" aria-label={t.back} onClick={() => goBack({ at: 'today' })}><Icon name="back" /></button>
  const known = use(Data)
  const mine = given.get()
  const all = questionsFor(answers.experience, mine !== null || own)
  const next = (): void => go({ at: 'setup', id: String(step + 1) })
  const full: Answers = { experience: 0, slow: false, days: 3, place: 'gym', ...answers }
  // Someone who already has a schedule needs no suggestion
  const finish = (): void => {
    const ready = mine ?? (own ? 'own' : null)
    if (!ready) { next(); return }
    given.set(null)
    const person = personFrom(ready === 'own' ? full : { ...full, place: placeOf(ready) })
    keep(setUp(person, ready, Date.now()).then(() => go({ at: ready === 'own' ? 'edit' : 'plan' }, true)))
  }
  // A reload forgets the answers, so it begins with the first question again
  const lost = step > 1 && answers.experience === undefined
  useEffect(() => { if (lost) go({ at: 'setup', id: '1' }, true) }, [lost])
  if (step < 1) return known ? <Intro onEnd={() => goBack({ at: 'account' })} /> : <Welcome onEnd={() => go({ at: 'setup', id: '1' }, true)} />
  if (lost) return null
  if (step > all.length + 1) return <Suggestion answers={full} back={back} />
  if (step === all.length + 1) {
    if (!sick) return <Suggestion answers={full} back={back} />
    return (
      <>
        <header className="bar">{back}<span /><span /></header>
        <main><h1>{t.setup.doctor.title}</h1><p style={{ marginTop: 10 }}>{t.setup.doctor.text}</p></main>
        <div className="foot"><button type="button" className="go quiet" onClick={finish}>{t.setup.doctor.go}</button></div>
      </>
    )
  }
  const q = all[step - 1]!
  const say = (more: Partial<Answers>): void => { setAnswers({ ...answers, ...more }); next() }
  const picture = PICTURES[q]
  return (
    <>
      <header className="bar">
        {step > 1 || known ? back : <span />}
        <div className="line" role="img" aria-label={t.setup.progress(step, all.length)}><i style={{ width: `${(step / all.length) * 100}%` }} /></div><span />
      </header>
      <main key={q}>
        {picture ? <Moving move={picture} className="bleed fill question-picture" /> : null}
        {q === 'health' ? <Health /> : <h1 className="center" style={{ marginTop: 14 }}>{t.setup[q].ask}</h1>}
        {q === 'days' ? <Days answers={answers} onPick={(days) => setAnswers({ ...answers, days })} /> : (
          <div className="answers">{t.setup[q].answers.map((text, i) => (
            <button key={text} type="button" className="option" onClick={() => {
              if (q === 'experience') say({ experience: i as Answers['experience'] })
              else if (q === 'recovery') say({ slow: i === 1 })
              else if (q === 'place') say({ place: PLACES[i]! })
              else if (i === 1) { setSick(true); next() } else { setSick(false); finish() }
            }}>{text}</button>
          ))}</div>
        )}
      </main>
      {q === 'experience' && !mine && !own && !known ? <div className="foot two"><button type="button" className="text" onClick={() => setOwn(true)}>{t.setup.own}</button><button type="button" className="text" onClick={() => go({ at: 'restore' })}>{t.backup.have}</button></div> : null}
      {q === 'days' ? <div className="foot"><button type="button" className="go" onClick={() => say({ days: answers.days ?? 3 })}>{t.setup.next}</button></div> : null}
    </>
  )
}

const placeOf = ({ plan }: Shared): Answers['place'] => {
  const used = plan.workouts.flatMap((w) => w.items.flatMap((i) => EXERCISES[i.exercise] ?? []))
  return PLACES.findLast((p) => used.every((e) => e.places.includes(p))) ?? 'gym'
}
const Health = (): ReactNode => (
  <>
    <h1 style={{ marginTop: 8 }}>{t.setup.health.ask}</h1><p className="soft">{t.setup.health.note}</p>
    <ul className="dots">{t.setup.health.list.map((x) => <li key={x}>{x}</li>)}</ul>
  </>
)

const TONE = { best: 'good', good: 'good', enough: '', possible: '', tooMuch: 'careful' } as const
const Days = ({ answers, onPick }: { answers: Partial<Answers>; onPick: (days: number) => void }) => {
  const [why, setWhy] = useState(false)
  const { experience = 0, days = 3 } = answers
  const slow = experience > 0 && !!answers.slow
  const fit = dayFit(days, experience, slow)
  const reason = days === 1 ? t.setup.whyOne : t.setup.whyMany
  return (
    <div className="answers">
      <div className="numbers">{[1, 2, 3, 4, 5, 6].map((d) => {
        const f = dayFit(d, experience, slow)
        return <button key={d} type="button" className={TONE[f]} aria-pressed={d === days} onClick={() => onPick(d)}>{t.num.plain(d)}<small>{t.setup.days.fit[f]}</small></button>
      })}</div>
      <p className={`center days-line ${TONE[fit]}`} role="status">
        {t.setup.days.line(days, slow, fit === 'tooMuch')}{days === 1 || days > 4 ? <> <button type="button" className="link" onClick={() => setWhy(true)}>{t.setup.why}</button></> : null}
      </p>
      {why ? <Sheet title={reason.title} onClose={() => setWhy(false)} foot={<button type="button" className="go" onClick={() => setWhy(false)}>{t.close}</button>}>{reason.text.map((x) => <p key={x}>{x}</p>)}</Sheet> : null}
    </div>
  )
}
