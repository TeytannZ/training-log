import { musclesOf } from '../../domain/home'
import type { PlanItem } from '../../domain/types'
import { t } from '../../i18n'
import { useAll, useWords } from '../../ui/catalogue'
import { Sheet } from '../../ui/parts'
import { MuscleMap, MuscleWords, Thumb } from '../../ui/pictures'

export const ListSheet = ({ items, onClose }: { items: readonly PlanItem[]; onClose: () => void }) => {
  const all = useAll()
  const words = useWords()
  const ids = items.map((i) => i.exercise)
  return (
    <Sheet title={t.today.list} onClose={onClose} foot={<button type="button" className="go" onClick={onClose}>{t.close}</button>}>
      <MuscleMap exercises={ids} />
      <MuscleWords muscles={musclesOf(ids, all)} levels={1} />
      <div className="row"><Thumb move="treadmill" /><span><b>{t.today.warmup}</b><small>{t.today.warmupLine}</small></span></div>
      {items.map((i) => {
        const e = all[i.exercise]!
        return <div key={i.exercise} className="row"><Thumb move={i.exercise} /><span><b>{words(i.exercise).name}</b><small>{t.today.range(i.sets, ...e.range, e.kind === 'timed')}</small></span></div>
      })}
    </Sheet>
  )
}
