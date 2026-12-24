// How much work each part of the body gets in a usual week. Only the number, no grade: TRAINING, section 13.
import { useState } from 'react'
import { useData, useNow } from '../../app/live'
import { back } from '../../app/route'
import type { Part } from '../../domain/bodyParts'
import { dayOf } from '../../domain/days'
import { setsAWeek } from '../../domain/progress'
import { t } from '../../i18n'
import { useAll } from '../../ui/catalogue'
import { Bar, Sheet } from '../../ui/parts'

const w = t.progress.week
/** Short bars should not look like a lot, so a full bar is at least this many */
const FULL = 12
export const Sets = () => {
  const { workouts } = useData()
  const { weeks, parts } = setsAWeek(workouts, useAll(), dayOf(useNow(60_000)))
  const [open, setOpen] = useState<Part | null>(null)
  const [why, setWhy] = useState(false)
  const full = Math.max(FULL, ...Object.values(parts).map((x) => x.sets))
  return (
    <>
      <Bar title={t.progress.sets} onBack={() => back({ at: 'progress' })} />
      <main>
        {weeks === 0 ? <div className="message"><p>{w.none}</p></div> : (
          <>
            <p className="soft">{w.line(weeks)}</p>
            {(Object.keys(parts) as Part[]).map((k) => (
              <div key={k} className="bar-row">
                <button type="button" aria-expanded={open === k} aria-label={w.part(w.parts[k], w.number(parts[k].sets))} disabled={parts[k].muscles.length === 0} onClick={() => setOpen(open === k ? null : k)}>
                  <b>{w.parts[k]}</b><span className="track"><i style={{ width: `${(parts[k].sets / full) * 100}%` }} /></span><strong><bdi>{w.number(parts[k].sets)}</bdi></strong>
                </button>
                {open === k ? <ul>{parts[k].muscles.map(([m, sets]) => <li key={m}><span>{t.muscle[m]}</span><bdi>{w.number(sets)}</bdi></li>)}</ul> : null}
              </div>
            ))}
            <p className="soft small" style={{ marginTop: 10 }}>{w.tap}</p>
            <button type="button" className="text push" onClick={() => setWhy(true)}>{w.enough}</button>
          </>
        )}
      </main>
      {why ? <Sheet title={w.enough} onClose={() => setWhy(false)} foot={<button type="button" className="go" onClick={() => setWhy(false)}>{t.close}</button>}>{w.why.map((x) => <p key={x}>{x}</p>)}</Sheet> : null}
    </>
  )
}
