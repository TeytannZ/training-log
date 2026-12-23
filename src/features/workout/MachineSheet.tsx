// "Machine not available?" One question, and every answer leads to one clear next step. docs/TRAINING.md, section 8.
import { useState } from 'react'
import { keep, useData } from '../../app/live'
import { EXERCISES } from '../../content/exercises'
import { replaceNow } from '../../data/store'
import { musclesOf } from '../../domain/home'
import { substitutes } from '../../domain/plans'
import { canDoLater, current, later, skip } from '../../domain/session'
import type { Workout } from '../../domain/types'
import { t } from '../../i18n'
import { Sheet } from '../../ui/parts'
import { Moving } from '../../ui/pictures'
import type { Act } from './MenuSheet'

export const MachineSheet = ({ w, act, onClose }: { w: Workout; act: Act; onClose: () => void }) => {
  const { person } = useData()
  const [step, setStep] = useState<'where' | 'look' | 'instead'>('where')
  const [forGood, setForGood] = useState(false)
  const [i, setI] = useState(0)
  const { exercise } = current(w)
  const next = w.items.find((x, j) => j > w.at && !x.skipped && x.log.length < x.sets)
  const instead = (always: boolean): void => { setForGood(always); setStep('instead') }
  if (step === 'look') {
    return (
      <Sheet key="look" title={t.workout.look} onClose={onClose}
        foot={<><button type="button" className="text" onClick={() => instead(true)}>{t.workout.gone}</button><button type="button" className="go" onClick={onClose}>{t.workout.found}</button></>}>
        <Moving move={exercise} className="card" />
        <p className="sign" dir="ltr" lang="en">{t.exercise(exercise).sign}</p>
        <p className="soft center">{t.workout.signLine}</p>
      </Sheet>
    )
  }
  if (step === 'instead') {
    const list = substitutes(exercise, person, EXERCISES, w.items.map((x) => x.exercise))
    const id = list[i % list.length]
    if (!id) {
      return <Sheet key="none" title={t.workout.noOther} onClose={onClose} foot={<button type="button" className="go" onClick={() => { onClose(); act(skip) }}>{t.workout.skipIt}</button>}><p>{t.workout.noOtherText}</p></Sheet>
    }
    const e = EXERCISES[id]!
    const needs = e.places.includes('none') ? t.workout.nothingNeeded : e.places.includes('dumbbells') ? t.workout.onlyDumbbell : ''
    return (
      <Sheet key="instead" title={t.workout.instead} onClose={onClose} foot={
        <>
          <button type="button" className="text" onClick={() => (list.length > 1 ? setI(i + 1) : setStep('where'))}>{list.length > 1 ? t.workout.another : t.back}</button>
          <button type="button" className="go" onClick={() => { onClose(); keep(replaceNow(w.id, id, forGood, Date.now())) }}>{t.workout.use}</button>
        </>}>
        <Moving key={id} move={id} className="card" />
        <h2 className="center">{t.exercise(id).name}</h2>
        <p className="center">{t.workout.sameMuscles(t.muscles(musclesOf([exercise], EXERCISES)[0].filter((m) => [...e.most, ...e.helps].includes(m))))} {needs}</p>
        <p className="center soft">{forGood ? t.workout.forGood : t.workout.forToday}</p>
      </Sheet>
    )
  }
  const canWait = next !== undefined && canDoLater(w)
  return (
    <Sheet key="where" title={t.workout.where} onClose={onClose} foot={<button type="button" className="text" onClick={onClose}>{t.back}</button>}>
      <button type="button" className="option" onClick={() => { if (canWait) { onClose(); act(later) } else instead(false) }}>{t.workout.busy}<small>{canWait ? t.workout.busyNext(t.exercise(next.exercise).name) : t.workout.busySame}</small></button>
      <button type="button" className="option" onClick={() => setStep('look')}>{t.workout.lost}<small>{t.workout.lostLine}</small></button>
      <button type="button" className="option" onClick={() => instead(true)}>{t.workout.gone}<small>{t.workout.goneLine}</small></button>
    </Sheet>
  )
}
