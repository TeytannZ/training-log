// The door: one button. What we keep about a person is said before they come in. SPEC, section 4.
import { useEffect, useState } from 'react'
import { useSync } from '../../app/live'
import { enter, load } from '../../data/engine'
import { notInOf, type NotIn } from '../../domain/trouble'
import { t } from '../../i18n'
import { Sheet } from '../../ui/parts'
import { Moving } from '../../ui/pictures'
import { OtherLanguage } from '../account/Choices'

const s = t.people.signIn
/** Google's window has to open in the same moment as the tap, so everything it needs is fetched before */
export const useEnter = (): { busy: boolean; wrong: NotIn | null; tap: () => void } => {
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState<NotIn | null>(null)
  useEffect(() => { load(true).catch(() => {}) }, [])
  const tap = (): void => {
    setBusy(true); setWrong(null)
    enter().catch((e: unknown) => setWrong(notInOf(e))).finally(() => setBusy(false))
  }
  return { busy, wrong, tap }
}
export const Privacy = ({ onClose }: { onClose: () => void }) => (
  <Sheet title={s.privacy} onClose={onClose} foot={<button type="button" className="go" onClick={onClose}>{t.done}</button>}><ul className="points">{s.keeps.map((x) => <li key={x}>{x}</li>)}</ul></Sheet>
)
export const SignIn = () => {
  const { busy, wrong, tap } = useEnter()
  const { erased } = useSync()
  const [privacy, setPrivacy] = useState(false)
  return (
    <>
      <main>
        <Moving move="barbell" className="bleed fill question-picture" />
        <OtherLanguage className="on-picture" />
        <h1 className="center" style={{ marginTop: 14 }}>{s.title}</h1>
        <p className="center" style={{ marginTop: 8 }}>{s.line}</p>
        <p className="center care" role="alert">{wrong ? s.notIn[wrong] : erased ? s.erased : null}</p>
      </main>
      <div className="foot"><p className="center small soft">{s.care}</p><button type="button" className="text" onClick={() => setPrivacy(true)}>{s.privacy}</button><button type="button" className="go" disabled={busy} onClick={tap}>{busy ? s.busy : s.go}</button></div>
      {privacy ? <Privacy onClose={() => setPrivacy(false)} /> : null}
    </>
  )
}
