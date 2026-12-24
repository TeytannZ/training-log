// Whose account this is, whether everything reached it, and the two ways out.
import { useState } from 'react'
import { keep, useAccount, useLive, useSaved, useSync } from '../../app/live'
import { back, go } from '../../app/route'
import { exit, forgetMe, run } from '../../data/engine'
import { keptOf, wouldLose } from '../../data/sync'
import { t } from '../../i18n'
import { Icon } from '../../ui/icons'
import { Bar, Sheet } from '../../ui/parts'
import { saveCopy, skipFilm } from './Gate'
import { Privacy, useEnter } from './SignIn'

const m = t.people.me
const Out = ({ lose, onClose }: { lose: boolean; onClose: () => void }) => (
  <Sheet title={m.out} onClose={onClose}>
    <p>{lose ? m.lose : m.outLine}</p>
    {lose ? <button type="button" className="option" onClick={() => void saveCopy()}>{m.copy}</button> : null}
    <button type="button" className={lose ? 'option danger' : 'option'} onClick={() => { skipFilm(); keep(exit().then(() => go({ at: 'today' }, true))) }}>{lose ? m.outAnyway : m.outYes}</button>
    <button type="button" className="option" onClick={onClose}>{m.stay}</button>
  </Sheet>
)
const Forget = ({ removed, data, onClose }: { removed: boolean; data: boolean; onClose: () => void }) => {
  const [state, setState] = useState<'ask' | 'busy' | 'failed'>('ask')
  const yes = (): void => { setState('busy'); skipFilm(); forgetMe().then(() => go({ at: 'today' }, true)).catch(() => setState('failed')) }
  return (
    <Sheet title={m.forget} onClose={onClose}>
      <p>{m.forgetLine}</p><p className="soft">{m.forgetAsk}</p>{removed ? <p className="soft">{m.forgetRemoved}</p> : null}
      <p role="alert" className="care">{state === 'failed' ? m.forgetFailed : null}</p>
      {data ? <button type="button" className="option" onClick={() => void saveCopy()}>{m.copy}</button> : null}
      <button type="button" className="option danger" disabled={state === 'busy'} onClick={yes}>{state === 'busy' ? m.forgetBusy : m.forgetYes}</button>
      <button type="button" className="option" onClick={onClose}>{m.stay}</button>
    </Sheet>
  )
}

export const Me = ({ data }: { data: boolean }) => {
  const account = useAccount()
  const saved = useSaved()
  const { busy, trouble } = useSync()
  const again = useEnter()
  const kept = useLive(() => keptOf(Date.now())) ?? []
  const [open, setOpen] = useState<'out' | 'lose' | 'forget' | 'privacy' | null>(null)
  const close = (): void => setOpen(null)
  if (!account) return null
  const inside = account.status === 'approved' || account.status === 'owner'
  // One last try, so as little as possible is left behind
  const leaving = async (): Promise<void> => { if (inside && await wouldLose()) await run(); setOpen(data && await wouldLose() ? 'lose' : 'out') }
  const row = (name: string, line: string, tap: () => void) => <button type="button" className="row" onClick={tap}><span><b>{name}</b>{line ? <small>{line}</small> : null}</span><Icon name="next" /></button>
  return (
    <>
      <Bar title={m.title} onBack={() => back({ at: inside ? 'account' : 'today' })} />
      <main>
        <div className="day-card"><p><b>{account.name}</b></p><p className="soft"><bdi>{account.email}</bdi></p>{inside ? <p role="status">{m.saved[saved]}</p> : null}</div>
        <p role="alert" className="care">{again.wrong ? t.people.signIn.notIn[again.wrong] : null}</p>
        <div className="rows">
          {kept.length > 0 && inside ? row(t.people.kept.title, t.people.kept.row, () => go({ at: 'kept' })) : null}
          {row(t.people.signIn.privacy, '', () => setOpen('privacy'))}
          {row(m.out, '', () => keep(leaving()))}
          {account.status === 'owner' ? null : row(m.forget, '', () => setOpen('forget'))}
        </div>
      </main>
      {!inside ? null : trouble === 'signIn'
        ? <div className="foot"><button type="button" className="go" disabled={again.busy} onClick={again.tap}>{t.people.signIn.again}</button></div>
        : saved === 'synced' ? null : <div className="foot"><button type="button" className="go" disabled={busy} onClick={() => void run()}>{m.check}</button></div>}
      {open === 'out' || open === 'lose' ? <Out lose={open === 'lose'} onClose={close} /> : null}
      {open === 'forget' ? <Forget removed={account.status === 'removed'} data={data} onClose={close} /> : null}
      {open === 'privacy' ? <Privacy onClose={close} /> : null}
    </>
  )
}
