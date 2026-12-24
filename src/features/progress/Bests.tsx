import { useState } from 'react'
import { back, go } from '../../app/route'
import { bestOf, type Best } from '../../domain/progress'
import type { Exercise } from '../../domain/types'
import { hasWeight } from '../../domain/weight'
import { t } from '../../i18n'
import { useWords } from '../../ui/catalogue'
import { Icon } from '../../ui/icons'
import { Bar, Sheet } from '../../ui/parts'
import { Thumb } from '../../ui/pictures'
import { useProgress } from './useProgress'

const b = t.progress.best
export const Bests = () => {
  const { list, today } = useProgress()
  const words = useWords()
  const [open, setOpen] = useState<{ e: Exercise; best: Best } | null>(null)
  const rows = list.flatMap(({ exercise: e, history }) => { const best = bestOf(e, history); return best ? [{ e, best }] : [] })
  const text = (e: Exercise, best: Best): string => t.num.oneSet(best.weight, best.count, e.kind)
  return (
    <>
      <Bar title={t.progress.bests} onBack={() => back({ at: 'progress' })} />
      <main>
        {rows.length === 0 ? <div className="message"><p>{b.none}</p></div> : null}
        <div className="rows">{rows.map((r) => (
          <button key={r.e.id} type="button" className="row" onClick={() => setOpen(r)}><Thumb move={r.e.id} /><span><b>{words(r.e.id).name}</b><small>{text(r.e, r.best)}</small></span><Icon name="next" /></button>
        ))}</div>
      </main>
      {open ? (
        <Sheet title={words(open.e.id).name} onClose={() => setOpen(null)} foot={<button type="button" className="go" onClick={() => go({ at: 'progress', id: open.e.id })}>{b.show}</button>}>
          <p className="soft">{hasWeight(open.e) ? (open.e.kind === 'assisted' ? b.least : b.heaviest) : b.most}</p>
          <p className="best-number">{text(open.e, open.best)}</p>
          <p className="soft">{b.on(t.num.dayMonth(open.best.day, today))}</p>
          {open.best.estimate !== null && open.best.count > 1 ? <div className="day-card"><p><b>{b.estimate(open.best.estimate, !!words(open.e.id).eachHand)}</b></p><p className="soft">{b.estimateLine}</p></div> : null}
        </Sheet>
      ) : null}
    </>
  )
}
