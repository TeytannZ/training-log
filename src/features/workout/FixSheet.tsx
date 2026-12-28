import { useState } from 'react'
import { keep } from '../../app/live'
import { change } from '../../data/store'
import { addSetLike, canRemoveSet, removeSet, setWeights } from '../../domain/correct'
import { changeCount } from '../../domain/session'
import type { Workout } from '../../domain/types'
import { hasWeight, plus, typed } from '../../domain/weight'
import { t } from '../../i18n'
import { useAll, useWords } from '../../ui/catalogue'
import { Icon } from '../../ui/icons'
import { NumberSheet, Sheet, Stepper } from '../../ui/parts'

/** Corrects sets that are already written: the weight, the repetitions, a set too many or one that was forgotten */
export const FixSheet = ({ w, item, onClose }: { w: Workout; item: number; onClose: () => void }) => {
  const all = useAll()
  const words = useWords()
  const { exercise, log } = w.items[item]!
  const e = all[exercise]!
  const by = e.kind === 'timed' ? 5 : 1
  const weighted = hasWeight(e)
  const [apart, setApart] = useState(() => log.some((s) => s.weight !== log[0]!.weight))
  /** The set whose weight is typed. null: all of them */
  const [typing, setTyping] = useState<{ set: number | null } | null>(null)
  const act = (how: (x: Workout, now: number) => Workout): void => { keep(change(w.id, (x) => how(x, Date.now()))) }
  const put = (set: number | null, g: number): void => act((x, now) => setWeights(x, item, set, g, now))
  const add = (set: number, n: number): void => act((x, now) => changeCount(x, item, set, n, now))
  const weigh = (set: number | null, value: number) => {
    // From what is saved, not from what is on the screen: two quick taps have to count twice
    const to = (steps: number): void => act((x, now) => setWeights(x, item, set, plus(e, x.items[item]!.log[set ?? 0]!.weight, steps), now))
    return <Stepper value={t.num.weight(value)} unit={words(exercise).eachHand ? t.kgEach : t.kg} less={t.workout.lessWeight} more={t.workout.moreWeight} onLess={() => to(-1)} onMore={() => to(1)} onType={() => setTyping({ set })} typeLabel={t.workout.typeWeight} />
  }
  if (typing) {
    return <NumberSheet title={t.workout.typeWeight} start={t.num.weight(log[typing.set ?? 0]!.weight)} onClose={() => setTyping(null)} onSave={(x) => { put(typing.set, typed(e, x)); setTyping(null) }} />
  }
  return (
    <Sheet title={words(exercise).name} onClose={onClose} foot={<button type="button" className="go" onClick={onClose}>{t.done}</button>}>
      {weighted && !apart && log[0] ? <><p className="set-name">{t.record.sameWeight}</p>{weigh(null, log[0].weight)}</> : null}
      {log.map((s, i) => (
        <div key={s.at + i}>
          <div className="set-name with-remove">{t.finish.set(i + 1)}
            {canRemoveSet(w) ? <button type="button" aria-label={t.record.removeSet(i + 1)} onClick={() => { if (log.length === 1) onClose(); act((x, now) => removeSet(x, item, i, now)) }}><Icon name="remove" /></button> : null}</div>
          {weighted && apart ? weigh(i, s.weight) : null}
          <Stepper value={t.num.plain(s.count)} unit={t.num.repsWord(s.count, e.kind)} less={t.less} more={t.more} onLess={() => add(i, -by)} onMore={() => add(i, by)} /></div>
      ))}
      <button type="button" className="text" onClick={() => act((x, now) => addSetLike(x, item, now))}>{t.record.addSet}</button>
      {weighted && !apart && log.length > 1 ? <button type="button" className="text" onClick={() => setApart(true)}>{t.record.eachWeight}</button> : null}
    </Sheet>
  )
}
