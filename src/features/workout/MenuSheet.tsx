import { useData } from '../../app/live'
import { addSet, canDoLater, current, later, skip, wasWarmup } from '../../domain/session'
import type { Workout } from '../../domain/types'
import { t } from '../../i18n'
import { useWords } from '../../ui/catalogue'
import { Icon } from '../../ui/icons'
import { Sheet } from '../../ui/parts'

export type Act = (how: (w: Workout, now: number) => Workout) => void
interface Props { w: Workout; act: Act; onClose: () => void; onSwap: () => void; onFix: () => void; onNote: () => void; onEnd: () => void }
/** Everything that is needed only sometimes */
export const MenuSheet = ({ w, act, onClose, onSwap, onFix, onNote, onEnd }: Props) => {
  const words = useWords()
  const item = current(w)
  const note = useData().notes[item.exercise]
  const next = w.items.find((x, i) => i > w.at && !x.skipped && x.log.length < x.sets)
  const run = (how: (x: Workout, now: number) => Workout) => (): void => { onClose(); act(how) }
  const rows: [name: string, line: string | null, tap: () => void][] = [
    ...(item.log.length === 0 ? [[t.workout.swap, t.workout.swapLine, onSwap] as [string, string, () => void]] : []),
    ...(next && canDoLater(w) ? [[t.workout.later, t.workout.laterLine(words(next.exercise).name), run(later)] as [string, string, () => void]] : []),
    ...(item.log.length > 0 ? [[t.workout.fix, null, onFix] as [string, null, () => void], [t.workout.warmupWas, t.workout.warmupWasLine, run(wasWarmup)] as [string, string, () => void]] : []),
    [t.workout.note, note ?? t.workout.noteLine, onNote],
    [t.workout.addSet, null, run(addSet)],
    [t.workout.skip, null, run(skip)],
    [t.workout.end, t.workout.endLine, () => { onClose(); onEnd() }],
  ]
  return (
    <Sheet title={words(item.exercise).name} onClose={onClose} foot={<button type="button" className="text" onClick={onClose}>{t.back}</button>}>
      {rows.map(([name, line, tap]) => <button key={name} type="button" className="row" onClick={tap}><span><b>{name}</b>{line ? <small>{line}</small> : null}</span><Icon name="next" /></button>)}
    </Sheet>
  )
}
