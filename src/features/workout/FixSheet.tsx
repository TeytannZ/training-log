import { keep } from '../../app/live'
import { change } from '../../data/store'
import { changeCount } from '../../domain/session'
import type { Workout } from '../../domain/types'
import { t } from '../../i18n'
import { useAll, useWords } from '../../ui/catalogue'
import { Sheet, Stepper } from '../../ui/parts'

/** Corrects the repetitions of sets that are already written */
export const FixSheet = ({ w, item, onClose }: { w: Workout; item: number; onClose: () => void }) => {
  const all = useAll()
  const words = useWords()
  const { exercise, log } = w.items[item]!
  const e = all[exercise]!
  const by = e.kind === 'timed' ? 5 : 1
  const add = (set: number, n: number): void => { keep(change(w.id, (x) => changeCount(x, item, set, n, Date.now()))) }
  return (
    <Sheet title={words(exercise).name} onClose={onClose} foot={<button type="button" className="go" onClick={onClose}>{t.done}</button>}>
      {log.map((s, i) => (
        <div key={s.at + i}><p className="set-name">{t.finish.set(i + 1)}</p>
          <Stepper value={String(s.count)} unit={t.num.repsWord(s.count, e.kind)} less={t.less} more={t.more} onLess={() => add(i, -by)} onMore={() => add(i, by)} /></div>
      ))}
    </Sheet>
  )
}
