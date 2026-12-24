// All exercises. With id: choosing one for that workout of the schedule.
import { useState } from 'react'
import { keep, useData } from '../../app/live'
import { back, go } from '../../app/route'
import { changePlan } from '../../data/store'
import { isFor, PARTS, type Part } from '../../domain/bodyParts'
import { addExercise } from '../../domain/edit'
import { find } from '../../domain/search'
import { t } from '../../i18n'
import { useAll, useWords } from '../../ui/catalogue'
import { Icon } from '../../ui/icons'
import { Bar } from '../../ui/parts'
import { Thumb } from '../../ui/pictures'

export const Library = ({ id: into }: { id?: string | undefined }) => {
  const { plan, person, removed } = useData()
  const all = useAll()
  const words = useWords()
  const [typed, setTyped] = useState('')
  const [part, setPart] = useState<Part | null>(null)
  const workout = plan.workouts.find((w) => w.key === into)
  const texts = Object.fromEntries(Object.keys(all).filter((x) => !removed.includes(x)).map((x) => { const w = words(x); return [x, [w.name, w.also, w.sign].filter(Boolean).join(' ')] }))
  const list = find(typed, texts).filter((x) => !part || isFor(all[x]!, part))
  const tap = (x: string): void => {
    if (!workout) { go({ at: 'exercise', id: x }); return }
    keep(changePlan((p) => addExercise(p, workout.key, x, all[x]!.sets, Date.now()), Date.now()))
    back({ at: 'edit', id: workout.key })
  }
  return (
    <>
      <Bar title={workout ? t.library.choose : t.library.title} onBack={() => back(workout ? { at: 'edit', id: workout.key } : { at: 'plan' })} />
      <div className="filters">
        <label className="search"><Icon name="search" /><input type="search" aria-label={t.library.search} placeholder={t.library.search} value={typed} onChange={(e) => setTyped(e.target.value)} /></label>
        <div className="chips">{(Object.keys(PARTS) as Part[]).map((p) => <button key={p} type="button" aria-pressed={p === part} onClick={() => setPart(p === part ? null : p)}>{t.library.parts[p]}</button>)}</div>
      </div>
      <main>
        <div className="rows">
          {list.map((x) => {
            const e = all[x]!
            const here = workout?.items.some((i) => i.exercise === x) ?? false
            const tag = here ? null : person.missing.includes(x) ? <span className="tag">{t.library.missing}</span>
              : e.safety === 'alone' ? (e.own ? <span className="tag">{t.library.mine}</span> : null) : <span className="tag careful">{t.library[e.safety]}</span>
            return (
              <button key={x} type="button" className="row" disabled={here} onClick={() => tap(x)}>
                <Thumb move={x} /><span><b>{words(x).name}</b><small>{here ? t.library.already : t.muscles(e.most)}</small></span>{here ? <Icon name="check" /> : tag}
              </button>
            )
          })}
        </div>
        {list.length === 0 ? <p className="center" style={{ marginTop: 20 }}>{t.library.nothing}</p> : null}
        <button type="button" className="text" onClick={() => go({ at: 'own' })}>{t.library.add}</button>
      </main>
    </>
  )
}
