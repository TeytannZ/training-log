// Only for the owner: who asks to come in, and who is in. The server refuses this list to everyone else.
import { useCallback, useEffect, useState } from 'react'
import { useNow } from '../../app/live'
import { back } from '../../app/route'
import { load, run } from '../../data/engine'
import type { Member } from '../../data/server'
import { dayOf } from '../../domain/days'
import { t } from '../../i18n'
import { Icon } from '../../ui/icons'
import { Bar, Sheet } from '../../ui/parts'

const l = t.people.list
export const People = () => {
  const [all, setAll] = useState<Member[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [open, setOpen] = useState<Member | null>(null)
  const today = dayOf(useNow(60_000))
  const read = useCallback(async () => {
    try { setAll(await (await load()).members()); setFailed(false) } catch { setFailed(true) }
  }, [])
  // Coming back to the app reads the list again: that is when someone says "I sent it"
  useEffect(() => {
    const look = (): void => { if (!document.hidden) void read() }
    look()
    document.addEventListener('visibilitychange', look)
    return () => document.removeEventListener('visibilitychange', look)
  }, [read])
  const decide = async (m: Member, status: 'approved' | 'removed'): Promise<void> => {
    setBusy(true); setOpen(null)
    try { await (await load()).decide(m.uid, status); await read(); void run() } catch { setFailed(true) }
    setBusy(false)
  }
  const those = (status: Member['status']): Member[] => (all ?? []).filter((m) => m.status === status).toSorted((a, b) => b.asked - a.asked)
  const nameOf = (m: Member): string => m.name || l.noName
  const rows = (title: string, list: Member[]) => (list.length === 0 ? null : (
    <section className="past-month"><h2>{title}</h2><div className="rows">{list.map((m) => (
      <button key={m.uid} type="button" className="row" disabled={busy} onClick={() => setOpen(m)}><span><b>{nameOf(m)}</b><small><bdi>{m.email}</bdi></small></span><Icon name="next" /></button>
    ))}</div></section>
  ))
  const asking = those('waiting')
  const nobody = all !== null && all.every((m) => m.status === 'owner')
  return (
    <>
      <Bar title={l.title} onBack={() => back({ at: 'account' })} />
      <main>
        <h1 className="unseen">{l.title}</h1>
        {failed ? <><p role="alert" className="care">{l.failed}</p><button type="button" className="option" onClick={() => void read()}>{l.again}</button></> : null}
        {nobody ? <div className="message"><p>{l.none}</p></div> : null}
        {asking.length > 0 ? <section className="past-month"><h2>{l.waiting}</h2>{asking.map((m) => (
          <div key={m.uid} className="day-card">
            <p><b>{nameOf(m)}</b></p><p className="soft"><bdi>{m.email}</bdi></p><p className="soft">{l.asked(dayOf(m.asked), today)}</p>
            <div className="yes-no"><button type="button" className="go" disabled={busy} aria-label={l.yesTo(nameOf(m))} onClick={() => void decide(m, 'approved')}>{l.yes}</button><button type="button" className="option" disabled={busy} aria-label={l.noTo(nameOf(m))} onClick={() => void decide(m, 'removed')}>{l.no}</button></div>
          </div>
        ))}</section> : null}
        {rows(l.approved, those('approved'))}
        {rows(l.removed, those('removed'))}
      </main>
      {open ? (
        <Sheet title={nameOf(open)} onClose={() => setOpen(null)}>
          {open.status === 'approved' ? <><p>{l.stopLine}</p><button type="button" className="option danger" onClick={() => void decide(open, 'removed')}>{l.stop}</button></> : <button type="button" className="option" onClick={() => void decide(open, 'approved')}>{l.start}</button>}
        </Sheet>
      ) : null}
    </>
  )
}
