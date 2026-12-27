// One schedule with its reason. Others are one tap away.
import { useState, type ReactNode } from 'react'
import { keep } from '../../app/live'
import { go } from '../../app/route'
import { EXERCISES, SLOTS } from '../../content/exercises'
import { setUp } from '../../data/store'
import { buildPlan, optionsFor, TEMPLATES } from '../../domain/plans'
import { personFrom, type Answers } from '../../domain/setup'
import type { TemplateId } from '../../domain/types'
import { t } from '../../i18n'
import { Moving } from '../../ui/pictures'
import { PlanWeek, TemplateSheet, templateTag } from '../plan/templates'

export const Suggestion = ({ answers, back }: { answers: Answers; back: ReactNode }) => {
  const person = personFrom(answers)
  const best = optionsFor(answers.days, person.experience, person.slow, person.place)
  const [template, setTemplate] = useState<TemplateId>(best[0]!)
  const [open, setOpen] = useState(false)
  const words = t.schedules[template]
  const first = buildPlan(template, person, EXERCISES, SLOTS, 0, '').workouts[0]?.items[0]?.exercise ?? 'barbell'
  const start = (): void => keep(setUp(person, template, Date.now()).then(() => go({ at: 'today' }, true)))
  return (
    <>
      <header className="bar">{back}<span /><span /></header>
      <main>
        <Moving key={first} move={first} className="bleed fill question-picture" />
        <p className="center" style={{ marginTop: 12, minHeight: 28 }}>{templateTag(template, answers.days > 1 ? best[0]! : null, person)}</p>
        <h1 className="center">{t.num.list([words.name, words.days])}</h1>
        <PlanWeek week={TEMPLATES[template]} firstWeekday={0} />
        <p className="center">{words.why}</p><p className="center soft">{person.place === 'none' ? t.setup.noKit : t.setup.try}</p>
      </main>
      <div className="foot">
        <button type="button" className="text" onClick={() => setOpen(true)}>{t.setup.others}</button>
        <button type="button" className="go" onClick={start}>{t.setup.take}</button>
      </div>
      {open ? <TemplateSheet list={person.place === 'none' ? best : [...new Set([...best, 'pushPullLegs' as const])]} best={best[0]!} person={person} now={null} onClose={() => setOpen(false)} onPick={(x) => { setTemplate(x); setOpen(false) }} /> : null}
    </>
  )
}
