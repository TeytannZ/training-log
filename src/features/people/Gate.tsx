// Who may see the app: people the owner approved. The server decides that. This only shows the right screen.
import { useEffect, useState, type ReactNode } from 'react'
import { useLive, useSync } from '../../app/live'
import { go, type Route } from '../../app/route'
import type { Account } from '../../data/db'
import { makeBackup } from '../../data/backup'
import { run } from '../../data/engine'
import { accountNow } from '../../data/sync'
import { dayOf } from '../../domain/days'
import { t } from '../../i18n'
import { saveFile } from '../../platform/file'
import { Welcome } from '../setup/Welcome'
import { Me } from './Me'
import { SignIn } from './SignIn'

const p = t.people
export const saveCopy = async (): Promise<void> => { const now = Date.now(); await saveFile(`training-log-${dayOf(now)}.txt`, await makeBackup(now), 'text/plain').catch(() => {}) }
const Message = ({ title, children, foot }: { title: string; children: ReactNode; foot: ReactNode }) => (
  <><main><div className="message"><h1>{title}</h1>{children}</div></main><div className="foot">{foot}</div></>
)
const toMe = <button type="button" className="text" onClick={() => go({ at: 'me' })}>{p.me.mine}</button>

const AGAIN = 30_000
const Waiting = ({ account }: { account: Account }) => {
  const { busy, trouble } = useSync()
  const [tapped, setTapped] = useState(false)
  useEffect(() => {
    const look = (): void => { if (!document.hidden) void run() }
    const timer = setInterval(look, AGAIN)
    document.addEventListener('visibilitychange', look)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', look) }
  }, [])
  return (
    <Message title={p.waiting.title} foot={<>{toMe}<button type="button" className="go" disabled={busy} onClick={() => { setTapped(true); void run() }}>{p.waiting.check}</button></>}>
      <p>{p.waiting.line}</p><p className="soft"><bdi>{account.email}</bdi></p>
      <p role="status">{!busy && tapped ? (trouble === 'offline' ? p.first.offline : p.waiting.notYet) : null}</p>
    </Message>
  )
}
const Removed = ({ data }: { data: boolean }) => (
  <Message title={p.removed.title} foot={<>{toMe}{data ? <button type="button" className="go" onClick={() => void saveCopy()}>{t.backup.save}</button> : null}</>}>
    <p>{p.removed.line}</p>{data ? <p>{p.removed.data}</p> : null}
  </Message>
)
const First = () => {
  const { trouble } = useSync()
  return trouble === null
    ? <Message title={p.first.title} foot={null}><div className="line working"><i /></div></Message>
    : <Message title={p.first.title} foot={<>{toMe}<button type="button" className="go" onClick={() => void run()}>{p.first.again}</button></>}><p>{trouble === 'offline' ? p.first.offline : trouble === 'newer' || trouble === 'full' ? p.me.saved[trouble].split('. ')[1] : p.first.failed}</p></Message>
}

/** The film is shown once, and never again to someone who just signed out */
let filmSeen = false
export const skipFilm = (): void => { filmSeen = true }
/** data: is there anything on this phone? The children are the app itself */
export const Gate = ({ route, data, children }: { route: Route; data: boolean; children: ReactNode }) => {
  const account = useLive(accountNow)
  const { erased } = useSync()
  const [film, setFilm] = useState(!filmSeen)
  if (account === undefined) return null
  if (account === null) return film && !filmSeen && !erased && !data && route.at === 'today' ? <Welcome onEnd={() => { skipFilm(); setFilm(false) }} /> : <SignIn />
  const inside = account.status === 'approved' || account.status === 'owner'
  if (!inside && route.at === 'me') return <Me data={data} />
  if (account.status === 'waiting') return <Waiting account={account} />
  if (!inside) return <Removed data={data} />
  // Their workouts may be on the server. Asking the first questions now would be wrong
  if (!data && account.synced === null) return route.at === 'me' ? <Me data={data} /> : <First />
  return children
}
