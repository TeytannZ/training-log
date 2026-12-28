// One workout of the schedule: its exercises, their order and their sets.
import { useState } from 'react'
import { keep, useData, useWorkoutName } from '../../app/live'
import { back, go } from '../../app/route'
import { changePlan } from '../../data/store'
import * as edit from '../../domain/edit'
import { minutes } from '../../domain/plans'
import type { Plan } from '../../domain/types'
import { t } from '../../i18n'
import { useAll, useWords } from '../../ui/catalogue'
import { Icon } from '../../ui/icons'
import { Bar, Said, Sheet, Stepper, TextSheet } from '../../ui/parts'
import { Thumb } from '../../ui/pictures'

const e = t.plan.editor
export const WorkoutEditor = ({ id }: { id: string }) => {
  const { plan } = useData()
  const all = useAll()
  const words = useWords()
  const name = useWorkoutName()(id)
  const [open, setOpen] = useState<string | null>(null)
  const [naming, setNaming] = useState(false)
  const [gone, setGone] = useState<{ text: string; before: Plan } | null>(null)
  const w = plan.workouts.find((x) => x.key === id)
  const up = (): void => back({ at: 'edit' })
  if (!w) return <><Bar title={t.plan.edit} onBack={up} /><main /></>
  const save = (how: (p: Plan, now: number) => Plan): void => keep(changePlan((p) => how(p, Date.now()), Date.now()))
  const item = w.items.find((i) => i.exercise === open)
  const at = w.items.findIndex((i) => i.exercise === open)
  const close = (): void => setOpen(null)
  return (
    <>
      <Bar title={t.plan.edit} onBack={up} />
      <main>
        <div className="exercise-name"><h1>{name}</h1><button type="button" className="link" onClick={() => setNaming(true)}>{e.rename}</button></div>
        <p className="soft">{w.items.length > 0 ? e.about(w.items.length, minutes(w.items, all)) : e.emptyWorkout}</p>
        {gone ? <Said onUndo={() => { save((_, now) => ({ ...gone.before, changed: now })); setGone(null) }}>{gone.text}</Said> : null}
        <div className="rows">
          {w.items.map((i) => (
            <button key={i.exercise} type="button" className="row" aria-label={e.moreRow(words(i.exercise).name)} onClick={() => setOpen(i.exercise)}>
              <Thumb move={i.exercise} /><span><b>{words(i.exercise).name}</b><small>{t.num.sets(i.sets)}</small></span><Icon name="more" />
            </button>
          ))}
        </div>
        {plan.workouts.length > 1 ? <button type="button" className="text push careful" onClick={() => { save((p, now) => edit.removeWorkout(p, id, now)); up() }}>{e.removeDay}</button> : null}
      </main>
      <div className="foot"><button type="button" className="go" onClick={() => go({ at: 'library', id })}>{e.add}</button></div>
      {item ? (
        <Sheet title={words(item.exercise).name} onClose={close} foot={<button type="button" className="go" onClick={close}>{t.done}</button>}>
          <Stepper value={t.num.plain(item.sets)} unit={t.num.setsWord(item.sets)} less={t.less} more={t.more}
            onLess={() => save((p, now) => edit.setSets(p, id, item.exercise, item.sets - 1, now))} onMore={() => save((p, now) => edit.setSets(p, id, item.exercise, item.sets + 1, now))} />
          <div className="rows" style={{ marginTop: 8 }}>
            {at > 0 ? <button type="button" className="row" onClick={() => save((p, now) => edit.moveExercise(p, id, item.exercise, -1, now))}><Icon name="up" /><span>{e.earlier}</span></button> : null}
            {at < w.items.length - 1 ? <button type="button" className="row" onClick={() => save((p, now) => edit.moveExercise(p, id, item.exercise, 1, now))}><Icon name="down" /><span>{e.later}</span></button> : null}
            <button type="button" className="row" onClick={() => go({ at: 'exercise', id: item.exercise })}><Icon name="today" /><span>{e.look}</span></button>
            <button type="button" className="row careful" onClick={() => { setGone({ text: e.removed(words(item.exercise).name), before: plan }); save((p, now) => edit.removeExercise(p, id, item.exercise, now)); close() }}><Icon name="remove" /><span>{e.remove}</span></button>
          </div>
        </Sheet>
      ) : null}
      {naming ? <TextSheet title={e.name} start={w.name ?? ''} most={30} onClose={() => setNaming(false)} onSave={(text) => { save((p, now) => edit.rename(p, id, text, now)); setNaming(false) }} /> : null}
    </>
  )
}
