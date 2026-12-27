// Something that was done today and not written down. It joins today's workout, it is not a second one.
import { useState } from 'react'
import { keep, useData } from '../../app/live'
import { change } from '../../data/store'
import { musclesOf } from '../../domain/home'
import { addForgotten, sessionsOf } from '../../domain/session'
import type { Workout } from '../../domain/types'
import { hasWeight, ours, plus } from '../../domain/weight'
import { t } from '../../i18n'
import { useAll, useWords } from '../../ui/catalogue'
import { Sheet, Stepper } from '../../ui/parts'
import { Thumb } from '../../ui/pictures'

interface Props { workout: Workout; /** A workout of another day, so nothing here says "today" */ past?: boolean; onClose: () => void; onDone: (text: string, undo: () => void) => void }
export const AddSheet = ({ workout, past = false, onClose, onDone }: Props) => {
  const { removed } = useData()
  const all = useAll()
  const words = useWords()
  const [id, setId] = useState<string | null>(null)
  if (id) return <HowMuch key={id} id={id} workout={workout} past={past} onBack={() => setId(null)} onClose={onClose} onDone={onDone} />
  const did = workout.items.filter((i) => i.log.length > 0).map((i) => i.exercise)
  return (
    <Sheet key="list" title={past ? t.record.whatElse : t.today.whatElse} onClose={onClose} foot={<button type="button" className="text" onClick={onClose}>{t.back}</button>}>
      {Object.keys(all).filter((x) => !did.includes(x) && !removed.includes(x)).map((x) => (
        <button key={x} type="button" className="row" onClick={() => setId(x)}><Thumb move={x} /><span><b>{words(x).name}</b><small>{t.muscles(musclesOf([x], all)[0])}</small></span></button>
      ))}
    </Sheet>
  )
}
const HowMuch = ({ id, workout, past = false, onBack, onClose, onDone }: Props & { id: string; onBack: () => void }) => {
  const all = useAll()
  const e = all[id]!
  const last = sessionsOf(id, useData().workouts).at(-1)?.sets.at(-1)
  const [sets, setSets] = useState(e.sets)
  const [weight, setWeight] = useState(ours(e, last?.weight ?? e.min))
  const [count, setCount] = useState(last?.count ?? Math.round((e.range[0] + e.range[1]) / 2))
  const by = e.kind === 'timed' ? 5 : 1
  const words = useWords()(id)
  const save = async (): Promise<void> => {
    const before = workout.items
    await change(workout.id, (w) => addForgotten(w, id, sets, weight, count, Date.now()))
    onDone(past ? t.record.added(words.name) : t.today.added(words.name), () => keep(change(workout.id, (w) => ({ ...w, items: before, changed: Date.now() }))))
  }
  return (
    <Sheet title={words.name} onClose={onClose} foot={<><button type="button" className="text" onClick={onBack}>{t.today.otherExercise}</button><button type="button" className="go" onClick={() => keep(save())}>{past ? t.record.addIt : t.today.addIt}</button></>}>
      <Stepper value={t.num.plain(sets)} unit={t.num.setsWord(sets)} less={t.less} more={t.more} onLess={() => setSets(Math.max(1, sets - 1))} onMore={() => setSets(sets + 1)} />
      {hasWeight(e) ? <Stepper value={t.num.weight(weight)} unit={words.eachHand ? t.kgEach : t.kg} less={t.less} more={t.more} onLess={() => setWeight(plus(e, weight, -1))} onMore={() => setWeight(plus(e, weight, 1))} /> : null}
      <Stepper value={t.num.plain(count)} unit={t.num.repsWord(count, e.kind)} less={t.less} more={t.more} onLess={() => setCount(Math.max(1, count - by))} onMore={() => setCount(count + by)} />
      {past && hasWeight(e) ? <p className="soft" style={{ marginTop: 12 }}>{t.record.remembered}</p> : null}
    </Sheet>
  )
}
