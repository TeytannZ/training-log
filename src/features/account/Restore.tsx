// Brings a copy back, also on a new phone before any question. The file is checked and shown first, then added.
import { use, useRef, useState } from 'react'
import { Data, keep, useNow } from '../../app/live'
import { back, go } from '../../app/route'
import { freshIn, openBackup, restore, type Opened } from '../../data/backup'
import type { Problem } from '../../domain/backup'
import { dayOf } from '../../domain/days'
import { t } from '../../i18n'
import { Icon } from '../../ui/icons'
import { Alert, Bar } from '../../ui/parts'

const b = t.backup
type State = { is: 'pick' } | { is: 'wrong'; problem: Problem | 'unread' } | { is: 'ready'; file: Opened; fresh: number }
/** done stands in the address: on a new phone the whole app begins anew when the copy is in */
export const Restore = ({ done }: { done: boolean }) => {
  const known = use(Data)
  const today = dayOf(useNow(60_000))
  const input = useRef<HTMLInputElement>(null)
  const [state, setState] = useState<State>({ is: 'pick' })
  const open = async (file: File): Promise<void> => {
    // Years of training fit in a few MB. A film picked by mistake would only freeze the phone
    if (file.size > 50_000_000) { setState({ is: 'wrong', problem: 'notOurs' }); return }
    let text: string
    try { text = await file.text() } catch { setState({ is: 'wrong', problem: 'unread' }); return }
    const got = openBackup(text)
    setState('problem' in got ? { is: 'wrong', problem: got.problem } : { is: 'ready', file: got, fresh: await freshIn(got.data, Date.now()) })
  }
  const choose = (): void => input.current?.click()
  if (done && known) {
    return <><Bar title={b.title} /><main><div className="message"><h1 className="finished"><Icon name="check" />{b.done}</h1></div></main><div className="foot"><button type="button" className="go" onClick={() => go({ at: 'today' }, true)}>{t.done}</button></div></>
  }
  // On a new phone the schedule in the file is worth adding, also without workouts
  const useful = state.is === 'ready' && (state.fresh > 0 || !known)
  return (
    <>
      <Bar title={b.restore} onBack={() => back({ at: known ? 'backup' : 'setup' })} />
      <main>
        <p className="gap">{b.pickLine}</p>
        <div aria-live="polite">
          {state.is === 'wrong' ? <Alert title={b.problems[state.problem][0]}>{b.problems[state.problem][1]}</Alert> : null}
          {state.is === 'ready' ? (
            <div className="day-card"><p className="soft">{b.made(t.num.dayMonth(dayOf(state.file.made), today))}</p><p><b>{state.file.data.workouts.length === 0 ? b.empty : b.fresh(state.fresh)}</b></p>{useful ? <p>{b.adds}</p> : null}</div>
          ) : null}
        </div>
        <input ref={input} type="file" hidden onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ''; if (file) void open(file) }} />
      </main>
      <div className="foot">
        {state.is === 'ready' ? <button type="button" className="text" onClick={choose}>{b.another}</button> : null}
        {state.is === 'ready' ? <button type="button" className="go" disabled={!useful} onClick={() => keep(restore(state.file, Date.now()).then(() => go({ at: 'restore', id: 'done' }, true)))}>{b.add}</button>
          : <button type="button" className="go" onClick={choose}>{state.is === 'wrong' ? b.another : b.pick}</button>}
      </div>
    </>
  )
}
